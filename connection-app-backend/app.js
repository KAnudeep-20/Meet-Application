import express from "express";
import cors from "cors";


import userRoutes from "./routes/userRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import communityRoutes from "./routes/communityRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";

import errorHandler from "./middleware/errorHandler.js";

import connectionRoutes from "./routes/connectionRoutes.js";
import recommendationRoutes from "./routes/recommendationRoutes.js";


const app = express();


app.use(cors());

app.use(express.json());



app.get("/", (req, res) => {

    res.json({

        success: true,

        message: "Connection App Backend Running"

    });

});



app.use(
    "/api/auth",
    authRoutes
);



app.use(
    "/api/users",
    userRoutes
);



app.use(
    "/api/chats",
    chatRoutes
);



app.use(
    "/api/connections",
    connectionRoutes
);



app.use(
    "/api/recommendations",
    recommendationRoutes
);


app.use(
    "/api/communities",
    communityRoutes
);


app.use(
    "/api/notifications",
    notificationRoutes
);


app.use(errorHandler);



export default app;