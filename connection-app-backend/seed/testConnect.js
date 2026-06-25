import mongoose from "mongoose";

const testConnect = async () => {
    try {
        console.log("Testing connection...");
        await mongoose.connect("mongodb+srv://24011cseai0151:harini123@cluster0.1sycrd8.mongodb.net/todoDB?retryWrites=true&w=majority", {
            serverSelectionTimeoutMS: 5000
        });
        console.log("SUCCESSFULLY CONNECTED TO ATLAS CLUSTER!");
        await mongoose.connection.close();
        process.exit(0);
    } catch (err) {
        console.error("CONNECTION FAILED:", err);
        process.exit(1);
    }
};

testConnect();
