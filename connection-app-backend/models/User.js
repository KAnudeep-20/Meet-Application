import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
    {
        // =====================
        // AUTHENTICATION
        // =====================
        googleId: {
            type: String,
            unique: true,
            sparse: true
        },

        email: {
            type: String,
            unique: true,
            required: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String
        },

        // =====================
        // PROFILE STATUS
        // =====================
        profileCompleted: {
            type: Boolean,
            default: false
        },

        // =====================
        // PROFILE DATA
        // =====================
        personalInfo: {
            name: {
                type: String,
                required: true,
                trim: true
            },
            dob: String,
            age: Number,
            gender: String
        },

        profile_pic: {
            type: String,
            default: ""
        },

        gallery: {
            type: [String],
            default: []
        },

        about: {
            type: String,
            default: ""
        },

        occupation: {
            jobTitle: {
                type: String,
                default: ""
            },
            company: {
                type: String,
                default: ""
            }
        },

        location: {
            city: String,
            state: String,
            country: String
        },

        lifestyle: {
            smoking: String,
            drinking: String,
            drugs: String,
            diet: String,
            exercise: String,
            pets: String
        },

        interests: {
            type: [String],
            default: []
        }
    },
    {
        timestamps: true
    }
);

export default mongoose.model("User", UserSchema);