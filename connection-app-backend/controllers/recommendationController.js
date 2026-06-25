import User from "../models/User.js";

import {
    calculateCompatibility,
    getMatchedFields
}
    from "../services/matchService.js";



export const getRecommendations = async (req, res) => {


    try {


        const currentUser =

            await User.findById(
                req.user.userId
            );


        if (!currentUser) {

            return res.status(404).json({

                success: false,

                message: "User not found"

            });

        }



        const users =

            await User.find({

                _id: {
                    $ne: currentUser._id
                },


                profileCompleted: true

            })

                .select("-password -refreshToken");




        const recommendations = users.map(
            user => {


                const score =

                    calculateCompatibility(
                        currentUser,
                        user
                    );


                return {

                    user,

                    score,


                    matchedOn:

                        getMatchedFields(
                            currentUser,
                            user
                        )

                };


            }

        );




        recommendations.sort(

            (a, b) =>
                b.score - a.score

        );




        res.status(200).json({

            success: true,

            count: recommendations.length,

            data: recommendations

        });



    }
    catch (error) {


        res.status(500).json({

            success: false,

            message: error.message

        });


    }

};