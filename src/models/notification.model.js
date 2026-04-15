import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },

    message: {
        type: String,
        required: true,
        minlength: 1,
        maxlength: 500
    },

    type: {
        type: String,
        enum: ["task", "project", "general"],
        default: "general"
    },

    isRead: {
        type: Boolean,
        default: false
    }

}, { timestamps: true });

const Notification = mongoose.model('Notification', notificationSchema);

export default Notification;