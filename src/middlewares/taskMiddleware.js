import mongoose from "mongoose";
import Task from "../models/task.model.js";
import logger from "../utils/logger.js";


async function getTask(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    return await Task.findById(id);
}


export const isTaskCreator = async (req, res, next) => {
    try {
        const { id } = req.params;

        
        if (!req.user || !req.user._id) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const task = await getTask(id);

        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        if (task.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "Only task creator can perform this action"
            });
        }

        req.task = task;
        next();

    } catch (error) {
        logger.error(`TaskCreator Middleware Error: ${error.message}`);
        next(error);
    }
};


export const isTaskAssigneeOrCreator = async (req, res, next) => {
    try {
        const { id } = req.params;

        
        if (!req.user || !req.user._id) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const task = await getTask(id);

        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        const userId = req.user._id.toString();

        const isCreator = task.createdBy.toString() === userId;
        const isAssignee = task.assignedTo?.toString() === userId;

        if (!isCreator && !isAssignee) {
            return res.status(403).json({
                message: "Access denied! You are not assigned to this task"
            });
        }

        req.task = task;
        next();

    } catch (error) {
        logger.error(`TaskAccess Middleware Error: ${error.message}`);
        next(error);
    }
};