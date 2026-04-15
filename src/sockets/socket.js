import { Server } from "socket.io";
import mongoose from "mongoose";
import logger from "../utils/logger.js";

let io;

export function initSocket(server) {
    io = new Server(server, {
        cors: {
            origin: process.env.CLIENT_URL || "*", // ✅ restrict in production
            methods: ["GET", "POST"]
        }
    });

    io.on("connection", (socket) => {

        logger.info(`User connected: ${socket.id}`);

        
        socket.on("join", (userId) => {
            try {
                
                if (!mongoose.Types.ObjectId.isValid(userId)) {
                    logger.warn(`Invalid userId for socket join: ${userId}`);
                    return;
                }

                socket.join(userId.toString());

                logger.info(`User ${userId} joined their room`);

            } catch (err) {
                logger.error(`Socket join error: ${err.message}`);
            }
        });

        socket.on("disconnect", () => {
            logger.info(`User disconnected: ${socket.id}`);
        });

        
        socket.on("error", (err) => {
            logger.error(`Socket error: ${err.message}`);
        });
    });

    return io;
}

export function getIO() {
    if (!io) {
        throw new Error("Socket.io not initialized!");
    }
    return io;
}