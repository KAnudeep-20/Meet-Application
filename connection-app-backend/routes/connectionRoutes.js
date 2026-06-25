import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";


import {

    sendRequest,

    acceptRequest,

    rejectRequest,

    getMyConnections,

    getPendingRequests

}
    from "../controllers/connectionController.js";



const router = express.Router();




// SEND REQUEST

router.post(
    "/request",
    authMiddleware,
    sendRequest
);




// ACCEPT

router.put(
    "/accept/:id",
    authMiddleware,
    acceptRequest
);




// REJECT

router.put(
    "/reject/:id",
    authMiddleware,
    rejectRequest
);




// MY CONNECTIONS

router.get(
    "/my-connections",
    authMiddleware,
    getMyConnections
);




// RECEIVED REQUESTS

router.get(
    "/pending",
    authMiddleware,
    getPendingRequests
);



export default router;