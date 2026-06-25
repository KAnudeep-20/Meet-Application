import express from "express";

import { validate } from "../validators/validationResult.js";
import { updateUserValidation } from "../validators/userValidator.js";


import {
    getUsers,
    getUserById,
    updateUser,
    searchUsers,
    getOnlineUsersAPI,
    completeProfile
}
    from "../controllers/userController.js";


import authMiddleware
    from "../middleware/authMiddleware.js";


const router = express.Router();



// ==============================
// SEARCH USERS
// ==============================

router.get(
    "/search",
    authMiddleware,
    searchUsers
);




// ==============================
// ONLINE USERS
// ==============================

router.get(
    "/online",
    authMiddleware,
    getOnlineUsersAPI
);




// ==============================
// COMPLETE PROFILE
// AFTER GOOGLE LOGIN
// ==============================

router.put(
    "/profile",
    authMiddleware,
    completeProfile
);




// ==============================
// GET ALL USERS
// ==============================

router.get(
    "/",
    getUsers
);




// ==============================
// GET USER BY ID
// ==============================

router.get(
    "/:id",
    getUserById
);




// ==============================
// UPDATE USER BY ID
// EXISTING API
// ==============================

router.put(
    "/:id",
    updateUserValidation,
    validate,
    updateUser
);



export default router;