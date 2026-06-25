import Message from "../models/Message.js";
import Conversation from "../models/Conversation.js";

import {
    getIO,
    getOnlineUsers
} from "./socketServer.js";


export const registerChatEvents = (socket) => {


    // =========================
    // SEND REAL TIME MESSAGE
    // =========================

    socket.on(
        "send-message",
        async (payload) => {
            try {
                const {
                    conversationId,
                    receiverId,
                    message
                } = payload;

                const receiverSocketId =
                    getOnlineUsers()
                        .get(receiverId);

                if (receiverSocketId) {
                    getIO()
                        .to(receiverSocketId)
                        .emit(
                            "new-message",
                            message
                        );
                }

                socket.emit(
                    "message-sent",
                    message
                );
            }
            catch (error) {
                socket.emit(
                    "message-error",
                    {
                        message: error.message
                    }
                );
            }



        });



};