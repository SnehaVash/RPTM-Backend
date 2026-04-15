import mongoose from "mongoose";
import ActivityLog from "../models/activityLog.model.js";


export async function createLog({ action, performedBy, project, task, description }) {

    
    if (!action || !performedBy) return null;

    if (!mongoose.Types.ObjectId.isValid(performedBy)) return null;
    if (project && !mongoose.Types.ObjectId.isValid(project)) project = null;
    if (task && !mongoose.Types.ObjectId.isValid(task)) task = null;

    return await ActivityLog.create({
        action,
        performedBy,
        project,
        task,
        description
    });
}


export async function getProjectLogs(projectId) {

    if (!mongoose.Types.ObjectId.isValid(projectId)) return [];

    return await ActivityLog.find({ project: projectId })
        .populate("performedBy", "name email")
        .sort({ createdAt: -1 })
        .select("-__v");
}