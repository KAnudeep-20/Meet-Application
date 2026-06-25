import mongoose from "mongoose";

const ConnectionSchema = new mongoose.Schema(
    {
        senderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        receiverId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        status: {
            type: String,
            enum: ["pending", "accepted", "rejected", "blocked"],
            default: "pending"
        }
    },
    {
        timestamps: true
    }
);

// index for faster queries
ConnectionSchema.index({ senderId: 1, receiverId: 1 });

export default mongoose.model("Connection", ConnectionSchema);