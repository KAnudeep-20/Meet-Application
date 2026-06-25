import Connection from "../models/Connection.js";



// ==============================
// SEND CONNECTION REQUEST
// ==============================

export const sendRequest = async (req, res) => {

    try {


        const senderId = req.user.userId;

        const { receiverId } = req.body;



        if (senderId === receiverId) {

            return res.status(400).json({

                success: false,

                message: "Cannot connect with yourself"

            });

        }



        const existing = await Connection.findOne({

            $or: [

                {
                    senderId,
                    receiverId
                },

                {
                    senderId: receiverId,
                    receiverId: senderId
                }

            ]

        });



        if (existing) {

            return res.status(400).json({

                success: false,

                message: "Connection already exists"

            });

        }




        const connection =
            await Connection.create({

                senderId,

                receiverId

            });



        res.status(201).json({

            success: true,

            data: connection

        });



    }
    catch (error) {

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};






// ==============================
// ACCEPT REQUEST
// ==============================

export const acceptRequest = async (req, res) => {

    try {


        const connection =
            await Connection.findByIdAndUpdate(

                req.params.id,

                {
                    status: "accepted"
                },

                {
                    new: true
                }

            );



        if (!connection) {

            return res.status(404).json({

                success: false,

                message: "Connection not found"

            });

        }



        res.status(200).json({

            success: true,

            data: connection

        });



    }
    catch (error) {

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};






// ==============================
// REJECT REQUEST
// ==============================

export const rejectRequest = async (req, res) => {


    try {


        const connection =
            await Connection.findByIdAndUpdate(

                req.params.id,

                {
                    status: "rejected"
                },

                {
                    new: true
                }

            );



        res.status(200).json({

            success: true,

            data: connection

        });



    }
    catch (error) {

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};






// ==============================
// GET MY CONNECTIONS
// ==============================

export const getMyConnections = async (req, res) => {


    try {


        const userId = req.user.userId;



        const connections =
            await Connection.find({

                $or: [

                    {
                        senderId: userId
                    },

                    {
                        receiverId: userId
                    }

                ],

                status: "accepted"


            })

                .populate(
                    "senderId",
                    "personalInfo email profile_pic"
                )

                .populate(
                    "receiverId",
                    "personalInfo email profile_pic"
                );




        res.status(200).json({

            success: true,

            count: connections.length,

            data: connections

        });



    }
    catch (error) {

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};






// ==============================
// GET PENDING REQUESTS
// ==============================

export const getPendingRequests = async (req, res) => {


    try {


        const userId = req.user.userId;



        const requests =
            await Connection.find({

                receiverId: userId,

                status: "pending"

            })

                .populate(
                    "senderId",
                    "personalInfo email profile_pic"
                );




        res.status(200).json({

            success: true,

            count: requests.length,

            data: requests

        });



    }
    catch (error) {

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};