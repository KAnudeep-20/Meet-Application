import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";


// =========================
// CREATE OR GET CONVERSATION
// =========================

export const getOrCreateChat = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { receiverId } = req.body;

        if (!receiverId) {
            return res.status(400).json({
                success: false,
                message: "Receiver ID is required"
            });
        }

        if (userId === receiverId) {
            return res.status(400).json({
                success: false,
                message: "Cannot create a conversation with yourself"
            });
        }

        let conversation = await Conversation.findOne({
            participants: {
                $size: 2,
                $all: [userId, receiverId]
            }
        });

        if (!conversation) {
            conversation = await Conversation.create({
                participants: [userId, receiverId]
            });
        }

        res.status(200).json({
            success: true,
            data: conversation
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};




// =========================
// SEND MESSAGE
// =========================

export const sendMessage = async (req, res) => {

    try {


        const {
            conversationId,
            text
        } = req.body;



        const message =
            await Message.create({

                conversationId,

                senderId: req.user.userId,

                text

            });



        await Conversation.findByIdAndUpdate(

            conversationId,

            {
                lastMessage: message._id
            }

        );



        res.status(201).json({

            success: true,

            data: message

        });


    }
    catch (error) {

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};




// =========================
// GET MESSAGES
// =========================

export const getMessages = async (req, res) => {

    try {


        const messages =
            await Message.find({

                conversationId: req.params.conversationId

            })

                .populate(
                    "senderId",
                    "personalInfo profile_pic"
                )

                .sort({
                    createdAt: 1
                });



        res.status(200).json({

            success: true,

            count: messages.length,

            data: messages

        });


    }
    catch (error) {

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};




// =========================
// GET USER CONVERSATIONS
// =========================

export const getUserChats = async (req, res) => {


    try {


        const conversations =
            await Conversation.find({

                participants: req.user.userId

            })

                .populate(
                    "participants",
                    "personalInfo email profile_pic"
                )

                .populate(
                    "lastMessage"
                );



        res.status(200).json({

            success: true,

            data: conversations

        });


    }
    catch (error) {

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};




// =========================
// READ MESSAGES
// =========================

export const markAsRead = async (req, res) => {


    try {


        await Message.updateMany(

            {

                conversationId: req.params.conversationId,

                read: false

            },

            {

                $set: {
                    read: true
                }

            }

        );


        res.status(200).json({

            success: true,

            message: "Messages marked read"

        });



    }
    catch (error) {

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};