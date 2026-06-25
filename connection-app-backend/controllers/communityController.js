import Community from "../models/Community.js";
import CommunityPost from "../models/CommunityPost.js";
import CommunityReply from "../models/CommunityReply.js";
import Notification from "../models/Notification.js";
import User from "../models/User.js";
import { getIO, getOnlineUsers } from "../socket/socketServer.js";

// Helper to notify a user via Socket.io
const emitSocketNotification = (recipientId, notification) => {
    try {
        const io = getIO();
        const onlineUsers = getOnlineUsers();
        if (io && onlineUsers) {
            const socketId = onlineUsers.get(String(recipientId));
            if (socketId) {
                io.to(socketId).emit("new-notification", notification);
            }
        }
    } catch (err) {
        console.error("Socket emit failed:", err);
    }
};

// Helper to notify community members on feed update
const emitSocketFeedUpdate = (memberId, eventName, data) => {
    try {
        const io = getIO();
        const onlineUsers = getOnlineUsers();
        if (io && onlineUsers) {
            const socketId = onlineUsers.get(String(memberId));
            if (socketId) {
                io.to(socketId).emit(eventName, data);
            }
        }
    } catch (err) {
        console.error("Socket feed emit failed:", err);
    }
};

// ==============================
// CREATE COMMUNITY
// ==============================
export const createCommunity = async (req, res) => {
    try {
        const { name, description, profilePicture, invitedMemberIds } = req.body;
        const creatorId = req.user.userId;

        if (!name) {
            return res.status(400).json({
                success: false,
                message: "Community name is required"
            });
        }

        // Setup members array. Creator is always Admin.
        const membersList = [{
            memberId: creatorId,
            role: "Admin",
            joinedAt: new Date()
        }];

        // Add invited members
        if (Array.isArray(invitedMemberIds)) {
            invitedMemberIds.forEach(id => {
                if (String(id) !== String(creatorId)) {
                    membersList.push({
                        memberId: id,
                        role: "Member",
                        joinedAt: new Date()
                    });
                }
            });
        }

        const community = await Community.create({
            name,
            description: description || "",
            profilePicture: profilePicture || "",
            createdBy: creatorId,
            admins: [creatorId],
            members: membersList
        });

        // Generate notifications for invited members
        for (const item of membersList) {
            if (String(item.memberId) !== String(creatorId)) {
                const notification = await Notification.create({
                    recipientId: item.memberId,
                    senderId: creatorId,
                    type: "added_to_community",
                    communityId: community._id,
                    content: `You have been added to the community: ${name}`
                });
                emitSocketNotification(item.memberId, notification);
            }
        }

        res.status(201).json({
            success: true,
            data: community
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ==============================
// GET CURRENT USER'S COMMUNITIES
// ==============================
export const getCommunities = async (req, res) => {
    try {
        const userId = req.user.userId;

        // Find communities where the user is in the members list
        const communities = await Community.find({
            "members.memberId": userId
        }).populate("createdBy", "personalInfo profile_pic");

        res.status(200).json({
            success: true,
            data: communities
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ==============================
// GET SINGLE COMMUNITY DETAILS
// ==============================
export const getCommunityById = async (req, res) => {
    try {
        const { communityId } = req.params;
        const userId = req.user.userId;

        const community = await Community.findById(communityId)
            .populate("members.memberId", "personalInfo profile_pic email")
            .populate("admins", "personalInfo profile_pic")
            .populate("createdBy", "personalInfo profile_pic");

        if (!community) {
            return res.status(404).json({
                success: false,
                message: "Community not found"
            });
        }

        // Verify membership
        const isMember = community.members.some(m => String(m.memberId._id || m.memberId) === String(userId));
        if (!isMember) {
            return res.status(403).json({
                success: false,
                message: "You are not a member of this community"
            });
        }

        res.status(200).json({
            success: true,
            data: community
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ==============================
// EXIT COMMUNITY
// ==============================
export const leaveCommunity = async (req, res) => {
    try {
        const { communityId } = req.params;
        const userId = req.user.userId;

        const community = await Community.findById(communityId);
        if (!community) {
            return res.status(404).json({
                success: false,
                message: "Community not found"
            });
        }

        // Verify membership
        const membership = community.members.find(m => String(m.memberId) === String(userId));
        if (!membership) {
            return res.status(400).json({
                success: false,
                message: "You are not a member of this community"
            });
        }

        // If user is Admin, check if they are the sole Admin
        if (membership.role === "Admin") {
            const adminCount = community.members.filter(m => m.role === "Admin").length;
            if (adminCount === 1 && community.members.length > 1) {
                return res.status(400).json({
                    success: false,
                    message: "You are the sole Admin. Please appoint another Admin before leaving."
                });
            }
        }

        // Remove user from members list
        community.members = community.members.filter(m => String(m.memberId) !== String(userId));
        // Remove from admins array if present
        community.admins = community.admins.filter(a => String(a) !== String(userId));

        // If no members left, delete the community or keep it. Let's delete it if no one is left.
        if (community.members.length === 0) {
            await Community.findByIdAndDelete(communityId);
            // Also clean up posts/replies
            await CommunityPost.deleteMany({ communityId });
            return res.status(200).json({
                success: true,
                message: "Successfully exited and deleted empty community"
            });
        }

        await community.save();

        res.status(200).json({
            success: true,
            message: "Successfully exited the community"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ==============================
// REMOVE MEMBER (ADMIN ONLY)
// ==============================
export const removeMember = async (req, res) => {
    try {
        const { communityId, memberId } = req.params;
        const requesterId = req.user.userId;

        const community = await Community.findById(communityId);
        if (!community) {
            return res.status(404).json({
                success: false,
                message: "Community not found"
            });
        }

        // Check if requester is Admin
        const isRequesterAdmin = community.members.some(m => String(m.memberId) === String(requesterId) && m.role === "Admin");
        if (!isRequesterAdmin) {
            return res.status(403).json({
                success: false,
                message: "Only admins can remove members"
            });
        }

        // Check if member to remove exists
        const memberIndex = community.members.findIndex(m => String(m.memberId) === String(memberId));
        if (memberIndex === -1) {
            return res.status(404).json({
                success: false,
                message: "Member not found in community"
            });
        }

        // Prevent removing the sole admin
        const targetMember = community.members[memberIndex];
        if (targetMember.role === "Admin") {
            const adminCount = community.members.filter(m => m.role === "Admin").length;
            if (adminCount === 1) {
                return res.status(400).json({
                    success: false,
                    message: "Cannot remove the sole Admin"
                });
            }
        }

        // Remove from members and admins
        community.members.splice(memberIndex, 1);
        community.admins = community.admins.filter(a => String(a) !== String(memberId));
        await community.save();

        // Create notification for removed member
        const notification = await Notification.create({
            recipientId: memberId,
            senderId: requesterId,
            type: "removed_from_community",
            communityId: community._id,
            content: `You have been removed from the community: ${community.name}`
        });
        emitSocketNotification(memberId, notification);

        // Notify member of removal via socket to update feed/leave view instantly
        emitSocketFeedUpdate(memberId, "removed-from-community-feed", { communityId });

        res.status(200).json({
            success: true,
            message: "Member successfully removed"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ==============================
// CREATE COMMUNITY POST
// ==============================
export const createPost = async (req, res) => {
    try {
        const { communityId } = req.params;
        const { content, attachments } = req.body;
        const authorId = req.user.userId;

        if (!content) {
            return res.status(400).json({
                success: false,
                message: "Post content is required"
            });
        }

        const community = await Community.findById(communityId);
        if (!community) {
            return res.status(404).json({
                success: false,
                message: "Community not found"
            });
        }

        // Verify membership
        const isMember = community.members.some(m => String(m.memberId) === String(authorId));
        if (!isMember) {
            return res.status(403).json({
                success: false,
                message: "You must be a member to post in this community"
            });
        }

        const post = await CommunityPost.create({
            communityId,
            authorId,
            content,
            attachments: attachments || []
        });

        // Populate author details to send back to client
        const populatedPost = await CommunityPost.findById(post._id)
            .populate("authorId", "personalInfo profile_pic");

        // Notify all other members
        for (const m of community.members) {
            if (String(m.memberId) !== String(authorId)) {
                // Save notification
                const notification = await Notification.create({
                    recipientId: m.memberId,
                    senderId: authorId,
                    type: "new_post",
                    communityId,
                    postId: post._id,
                    content: `New post in ${community.name} by ${populatedPost.authorId?.personalInfo?.name || "Member"}`
                });
                emitSocketNotification(m.memberId, notification);
            }
            // Emit feed update to all online members
            emitSocketFeedUpdate(m.memberId, "new-community-post", { communityId, post: populatedPost });
        }

        res.status(201).json({
            success: true,
            data: populatedPost
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ==============================
// GET COMMUNITY POSTS & REPLIES
// ==============================
export const getPosts = async (req, res) => {
    try {
        const { communityId } = req.params;
        const userId = req.user.userId;

        const community = await Community.findById(communityId);
        if (!community) {
            return res.status(404).json({
                success: false,
                message: "Community not found"
            });
        }

        // Verify membership
        const isMember = community.members.some(m => String(m.memberId) === String(userId));
        if (!isMember) {
            return res.status(403).json({
                success: false,
                message: "You must be a member to view posts in this community"
            });
        }

        // Fetch posts sorted chronologically (latest first or oldest first? Chronological feed is usually latest first. Let's do latest first.)
        const posts = await CommunityPost.find({ communityId })
            .populate("authorId", "personalInfo profile_pic")
            .sort({ createdAt: -1 });

        // Retrieve replies for each post
        const postsWithReplies = [];
        for (const post of posts) {
            const replies = await CommunityReply.find({ postId: post._id })
                .populate("authorId", "personalInfo profile_pic")
                .sort({ createdAt: 1 }); // replies chronologically sorted (oldest first)

            postsWithReplies.push({
                ...post.toObject(),
                replies
            });
        }

        res.status(200).json({
            success: true,
            data: postsWithReplies
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ==============================
// CREATE REPLY TO POST
// ==============================
export const createReply = async (req, res) => {
    try {
        const { communityId, postId } = req.params;
        const { content } = req.body;
        const authorId = req.user.userId;

        if (!content) {
            return res.status(400).json({
                success: false,
                message: "Reply content is required"
            });
        }

        const community = await Community.findById(communityId);
        if (!community) {
            return res.status(404).json({
                success: false,
                message: "Community not found"
            });
        }

        // Verify membership
        const isMember = community.members.some(m => String(m.memberId) === String(authorId));
        if (!isMember) {
            return res.status(403).json({
                success: false,
                message: "You must be a member to reply"
            });
        }

        const post = await CommunityPost.findById(postId);
        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        const reply = await CommunityReply.create({
            postId,
            authorId,
            content
        });

        const populatedReply = await CommunityReply.findById(reply._id)
            .populate("authorId", "personalInfo profile_pic");

        // Notify post author if reply is by another member
        if (String(post.authorId) !== String(authorId)) {
            const notification = await Notification.create({
                recipientId: post.authorId,
                senderId: authorId,
                type: "new_reply",
                communityId,
                postId,
                content: `New reply on your post in ${community.name} by ${populatedReply.authorId?.personalInfo?.name || "Member"}`
            });
            emitSocketNotification(post.authorId, notification);
        }

        // Emit reply update to all online members
        for (const m of community.members) {
            emitSocketFeedUpdate(m.memberId, "new-community-reply", { communityId, postId, reply: populatedReply });
        }

        res.status(201).json({
            success: true,
            data: populatedReply
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
