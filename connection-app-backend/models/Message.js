import mongoose from "mongoose";


const MessageSchema =
    new mongoose.Schema(

        {


            conversationId: {

                type: mongoose.Schema.Types.ObjectId,

                ref: "Conversation",

                required: true

            },



            senderId: {

                type: mongoose.Schema.Types.ObjectId,

                ref: "User",

                required: true

            },



            text: {

                type: String,

                required: true

            },



            read: {

                type: Boolean,

                default: false

            }



        },


        {
            timestamps: true
        }


    );



MessageSchema.index({
    conversationId: 1
});


MessageSchema.index({
    createdAt: 1
});



export default mongoose.model(
    "Message",
    MessageSchema
);