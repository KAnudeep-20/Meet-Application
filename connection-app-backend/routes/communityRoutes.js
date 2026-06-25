import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
    createCommunity,
    getCommunities,
    getCommunityById,
    leaveCommunity,
    removeMember,
    createPost,
    getPosts,
    createReply
} from "../controllers/communityController.js";

const router = express.Router();

router.post("/", authMiddleware, createCommunity);
router.get("/", authMiddleware, getCommunities);
router.get("/:communityId", authMiddleware, getCommunityById);
router.post("/:communityId/leave", authMiddleware, leaveCommunity);
router.delete("/:communityId/members/:memberId", authMiddleware, removeMember);
router.post("/:communityId/posts", authMiddleware, createPost);
router.get("/:communityId/posts", authMiddleware, getPosts);
router.post("/:communityId/posts/:postId/replies", authMiddleware, createReply);

export default router;
