import mongoose from "mongoose";
import Project from "../models/project.model.js";
import Task from "../models/task.model.js";
import { notifyUser } from "./notificationService.js";
import { createLog } from "./activityLogService.js";


export async function createProject(data, userId) {

    const project = await Project.create({
        ...data,
        createdBy: userId
    });

    await createLog({
        action: "project_created",
        performedBy: userId,
        project: project._id,
        description: `Project "${project.title}" was created`
    });

    return project;
}


export async function getAllProjects(userId) {

    if (!mongoose.Types.ObjectId.isValid(userId)) return [];

    return await Project.find({
        $or: [
            { createdBy: userId },
            { members: userId }
        ]
    })
        .populate("createdBy", "name email")
        .populate("members", "name email")
        .select("-__v");
}


export async function getProjectById(projectId) {

    if (!mongoose.Types.ObjectId.isValid(projectId)) return null;

    return await Project.findById(projectId)
        .populate("createdBy", "name email")
        .populate("members", "name email")
        .select("-__v");
}


export async function updateProject(projectId, data) {

    if (!mongoose.Types.ObjectId.isValid(projectId)) return null;

    const project = await Project.findById(projectId);
    if (!project) return null;

    Object.assign(project, data);
    await project.save();

    
    await createLog({
        action: "project_updated",
        performedBy: project.createdBy,
        project: project._id,
        description: `Project "${project.title}" was updated`
    });

    return project;
}


export async function deleteProject(projectId) {

    if (!mongoose.Types.ObjectId.isValid(projectId)) return null;

    const project = await Project.findById(projectId);
    if (!project) return null;

    
    await Task.deleteMany({ project: projectId });

    await Project.findByIdAndDelete(projectId);

    
    await createLog({
        action: "project_deleted",
        performedBy: project.createdBy,
        project: project._id,
        description: `Project "${project.title}" was deleted`
    });

    return project;
}


export async function addMember(projectId, memberId) {

    if (
        !mongoose.Types.ObjectId.isValid(projectId) ||
        !mongoose.Types.ObjectId.isValid(memberId)
    ) return null;

    const project = await Project.findById(projectId);
    if (!project) return null;

    const exists = project.members.some(
        m => m.toString() === memberId.toString()
    );

    if (exists) {
        throw new Error("User is already a member");
    }

    project.members.push(memberId);
    await project.save();

    await notifyUser({
        userId: memberId,
        message: `You have been added to project: ${project.title}`,
        type: "project"
    });

    await createLog({
        action: "member_added",
        performedBy: project.createdBy,
        project: project._id,
        description: `A member was added to project "${project.title}"`
    });

    return project;
}


export async function removeMember(projectId, memberId) {

    if (
        !mongoose.Types.ObjectId.isValid(projectId) ||
        !mongoose.Types.ObjectId.isValid(memberId)
    ) return null;

    const project = await Project.findById(projectId);
    if (!project) return null;

    project.members = project.members.filter(
        m => m.toString() !== memberId.toString()
    );

    await project.save();

    await notifyUser({
        userId: memberId,
        message: `You have been removed from project: ${project.title}`,
        type: "project"
    });

    await createLog({
        action: "member_removed",
        performedBy: project.createdBy,
        project: project._id,
        description: `A member was removed from project "${project.title}"`
    });

    return project;
}