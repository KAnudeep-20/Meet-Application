import mongoose from "mongoose";

const CommunityReplySchema = new mongoose.Schema(
    {
        postId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "CommunityPost",
            required: true
        },
        authorId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        content: {
            type: String,
            required: true,
            trim: true
        }
    },
    {
        timestamps: true
    }
);

// Index for retrieving replies under a post
CommunityReplySchema.index({ postId: 1, createdAt: 1 });

export default mongoose.model("CommunityReply", CommunityReplySchema);
