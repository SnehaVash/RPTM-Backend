import * as notificationService from "../services/notificationService.js";
import { successResponse, errorResponse } from "../utils/helpers.js";
import mongoose from "mongoose";

export async function getNotifications(req, res, next) {
    try {
        
        if (!req.user || !req.user._id) {
            return errorResponse(res, 401, "Unauthorized");
        }

        const notifications = await notificationService.getNotifications(req.user._id);

        return successResponse(res, 200, "Notifications fetched", { notifications });

    } catch (error) {
        next(error);
    }
}

export async function markAsRead(req, res, next) {
    try {
        const { id } = req.params;

        
        if (!req.user || !req.user._id) {
            return errorResponse(res, 401, "Unauthorized");
        }

        
        if (!id || typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
            return errorResponse(res, 400, "Invalid notification ID");
        }

        
        const notification = await notificationService.markAsRead(id, req.user._id);

        if (!notification) {
            return errorResponse(res, 404, "Notification not found");
        }

        return successResponse(res, 200, "Notification marked as read", { notification });

    } catch (error) {
        next(error);
    }
}

export async function markAllAsRead(req, res, next) {
    try {
      
        if (!req.user || !req.user._id) {
            return errorResponse(res, 401, "Unauthorized");
        }

        await notificationService.markAllAsRead(req.user._id);

        return successResponse(res, 200, "All notifications marked as read");

    } catch (error) {
        next(error);
    }
}