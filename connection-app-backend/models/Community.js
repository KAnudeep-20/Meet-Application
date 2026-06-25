import mongoose from "mongoose";

const CommunitySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        description: {
            type: String,
            trim: true,
            default: ""
        },
        profilePicture: {
            type: String,
            default: ""
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        admins: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User"
            }
        ],
        members: [
            {
                memberId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User",
                    required: true
                },
                joinedAt: {
                    type: Date,
                    default: Date.now
                },
                role: {
                    type: String,
                    enum: ["Admin", "Member"],
                    default: "Member"
                }
            }
        ]
    },
    {
        timestamps: true
    }
);

export default mongoose.model("Community", CommunitySchema);
