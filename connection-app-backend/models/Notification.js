import mongoose from "mongoose";

const NotificationSchema = new mongoose.Schema(
    {
        recipientId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        senderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },
        type: {
            type: String,
            enum: ["added_to_community", "removed_from_community", "new_post", "new_reply"],
            required: true
        },
        communityId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Community"
        },
        postId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "CommunityPost"
        },
        content: {
            type: String,
            required: true,
            trim: true
        },
        read: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

// Index for fast query of unread notifications for a user
NotificationSchema.index({ recipientId: 1, read: 1, createdAt: -1 });

export default mongoose.model("Notification", NotificationSchema);
