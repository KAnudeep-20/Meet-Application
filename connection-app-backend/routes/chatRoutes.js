import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";

import {
    getOrCreateChat,
    sendMessage,
    getMessages,
    getUserChats,
    markAsRead
}
    from "../controllers/chatController.js";


const router = express.Router();



router.post(
    "/create",
    authMiddleware,
    getOrCreateChat
);



router.post(
    "/send-message",
    authMiddleware,
    sendMessage
);



router.get(
    "/:conversationId/messages",
    authMiddleware,
    getMessages
);



router.get(
    "/user/:userId",
    authMiddleware,
    getUserChats
);



router.put(
    "/:conversationId/read",
    authMiddleware,
    markAsRead
);



export default router;