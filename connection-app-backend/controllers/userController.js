import User from "../models/User.js";
import { getOnlineUsers } from "../socket/socketServer.js";



// ==============================
// GET ALL USERS
// ==============================

export const getUsers = async (req, res) => {

    try {

        const users = await User.find();


        res.status(200).json({

            success: true,

            count: users.length,

            data: users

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
// GET USER BY ID
// ==============================

export const getUserById = async (req, res) => {

    try {


        const user =
            await User.findById(req.params.id);



        if (!user) {

            return res.status(404).json({

                success: false,

                message: "User not found"

            });

        }



        res.status(200).json({

            success: true,

            data: user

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
// UPDATE USER BY ID
// ==============================

export const updateUser = async (req, res) => {

    try {


        const user =
            await User.findByIdAndUpdate(

                req.params.id,

                req.body,

                {

                    new: true,

                    runValidators: true

                }

            );



        if (!user) {

            return res.status(404).json({

                success: false,

                message: "User not found"

            });

        }



        res.status(200).json({

            success: true,

            data: user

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
// SEARCH USERS
// ==============================

export const searchUsers = async (req, res) => {

    try {


        const keyword =
            req.query.q || "";



        const users =
            await User.find({

                name: {

                    $regex: keyword,

                    $options: "i"

                }

            });



        res.status(200).json({

            success: true,

            count: users.length,

            data: users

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
// ONLINE USERS
// ==============================

export const getOnlineUsersAPI = (req, res) => {


    res.status(200).json({

        success: true,

        users: Array.from(
            getOnlineUsers().keys()
        )

    });


};





// ==============================
// COMPLETE PROFILE AFTER GOOGLE LOGIN
// ==============================

export const completeProfile = async (req, res) => {


    try {


        const user =

            await User.findByIdAndUpdate(


                req.user.userId,


                {

                    ...req.body,

                    profileCompleted: true

                },


                {

                    new: true,

                    runValidators: true

                }


            );




        if (!user) {

            return res.status(404).json({

                success: false,

                message: "User not found"

            });

        }




        res.status(200).json({

            success: true,

            message: "Profile completed successfully",

            data: user

        });



    }
    catch (error) {


        res.status(500).json({

            success: false,

            message: error.message

        });


    }


};