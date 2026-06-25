import { Server } from "socket.io";
import { registerChatEvents } from "./chatEvents.js";


const onlineUsers = new Map();

let io;



export const initializeSocket = (server) => {


    io = new Server(server, {

        cors: {

            origin: "*",

            methods: [
                "GET",
                "POST"
            ]

        }

    });



    io.on("connection", (socket) => {


        console.log(
            "User connected:",
            socket.id
        );



        // =========================
        // SOCKET USER AUTHENTICATION
        // =========================
        socket.on(
            "user-auth",
            (userId) => {


                socket.userId = userId;


                console.log(
                    "Socket authenticated:",
                    userId
                );


            }
        );



        // Register chat events
        registerChatEvents(socket);




        // =========================
        // USER ONLINE
        // =========================
        socket.on(
            "user-online",
            (userId) => {


                onlineUsers.set(
                    userId,
                    socket.id
                );



                io.emit(
                    "online-users",
                    Array.from(
                        onlineUsers.keys()
                    )
                );


            }
        );





        // =========================
        // TYPING INDICATOR
        // =========================
        socket.on(
            "typing",
            ({ receiverId }) => {


                const receiverSocketId =
                    onlineUsers.get(receiverId);



                if (receiverSocketId) {


                    io.to(receiverSocketId)
                        .emit(
                            "user-typing"
                        );


                }


            }
        );





        // =========================
        // STOP TYPING
        // =========================
        socket.on(
            "stop-typing",
            ({ receiverId }) => {


                const receiverSocketId =
                    onlineUsers.get(receiverId);



                if (receiverSocketId) {


                    io.to(receiverSocketId)
                        .emit(
                            "user-stop-typing"
                        );


                }


            }
        );





        // =========================
        // DISCONNECT
        // =========================
        socket.on(
            "disconnect",
            () => {


                for (
                    const [userId, socketId]
                    of onlineUsers.entries()
                ) {


                    if (socketId === socket.id) {


                        onlineUsers.delete(
                            userId
                        );


                        break;


                    }


                }




                io.emit(
                    "online-users",
                    Array.from(
                        onlineUsers.keys()
                    )
                );



                console.log(
                    "Disconnected:",
                    socket.id
                );


            }
        );



    });



    return io;

};





export const getIO = () => io;



export const getOnlineUsers = () => onlineUsers;