import express from "express";

import {
    googleLogin,
    getMe,
    testGoogleLogin,
    register,
    login
}
    from "../controllers/authController.js";

import authMiddleware from "../middleware/authMiddleware.js";


const router = express.Router();


// ==============================
// CREDENTIALS AUTH
// ==============================
router.post("/register", register);
router.post("/login", login);


// ==============================
// GOOGLE AUTH LOGIN
// ==============================
// Real frontend Google OAuth will use this
router.post(
    "/google",
    googleLogin
);



// ==============================
// TEMP GOOGLE LOGIN TEST
// ==============================
// Remove after React Google OAuth integration
// This is only for generating JWT token using Postman
router.post(
    "/test-google",
    testGoogleLogin
);



// ==============================
// GET CURRENT USER
// ==============================
// Requires JWT token
router.get(
    "/me",
    authMiddleware,
    getMe
);



export default router;