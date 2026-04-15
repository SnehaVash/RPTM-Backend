import mongoose from "mongoose";
import Notification from "../models/notification.model.js";
import { getIO } from "../sockets/socket.js";


export async function notifyUser({ userId, message, type }) {

    const notification = await Notification.create({
        userId,
        message,
        type
    });

    const io = getIO();
    if (io) {
        io.to(userId.toString()).emit("notification", {
            message,
            type,
            createdAt: notification.createdAt
        });
    }

    return notification;
}


export async function getNotifications(userId) {

    if (!mongoose.Types.ObjectId.isValid(userId)) return [];

    return await Notification.find({ userId })
        .sort({ createdAt: -1 })
        .select("-__v");
}


export async function markAsRead(notificationId, userId) {

    if (
        !mongoose.Types.ObjectId.isValid(notificationId) ||
        !mongoose.Types.ObjectId.isValid(userId)
    ) return null;

    return await Notification.findOneAndUpdate(
        {
            _id: notificationId,
            userId: userId
        },
        { isRead: true },
        { new: true }
    );
}


export async function markAllAsRead(userId) {

    if (!mongoose.Types.ObjectId.isValid(userId)) return null;

    return await Notification.updateMany(
        { userId, isRead: false },
        { isRead: true }
    );
}