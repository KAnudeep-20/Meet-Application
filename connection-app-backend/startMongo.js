import { MongoMemoryServer } from 'mongodb-memory-server';
import fs from 'fs';
import path from 'path';

const startMongo = async () => {
    try {
        const dbPath = path.resolve('./db_data');
        if (!fs.existsSync(dbPath)) {
            fs.mkdirSync(dbPath, { recursive: true });
        }

        console.log("Starting MongoMemoryServer at dbPath:", dbPath);
        const mongod = await MongoMemoryServer.create({
            instance: {
                dbPath: dbPath,
                port: 27017,
                storageEngine: 'wiredTiger'
            }
        });

        const uri = mongod.getUri();
        console.log("=========================================");
        console.log("LOCAL PERSISTENT MONGODB RUNNING SUCCESSFULLY!");
        console.log("Connection URI:", uri);
        console.log("=========================================");

        // Keep process alive
        process.stdin.resume();
    } catch (err) {
        console.error("Failed to start local MongoDB:", err);
        process.exit(1);
    }
};

startMongo();
