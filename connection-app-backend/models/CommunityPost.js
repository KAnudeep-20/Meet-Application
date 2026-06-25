import mongoose from "mongoose";

const CommunityPostSchema = new mongoose.Schema(
    {
        communityId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Community",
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
        },
        attachments: {
            type: [String],
            default: []
        }
    },
    {
        timestamps: true
    }
);

// Index for fast chronological feed retrieval within a community
CommunityPostSchema.index({ communityId: 1, createdAt: -1 });

export default mongoose.model("CommunityPost", CommunityPostSchema);
