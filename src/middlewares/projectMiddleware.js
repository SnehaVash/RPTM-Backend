import mongoose from "mongoose";
import Project from "../models/project.model.js";
import logger from "../utils/logger.js";


async function getProject(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    return await Project.findById(id);
}


export const isProjectOwner = async (req, res, next) => {
    try {
        const { id } = req.params;

        
        if (!req.user || !req.user._id) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const project = await getProject(id);

        if (!project) {
            return res.status(404).json({ message: "Project not found" });
        }

        if (project.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "Only project owner can perform this action"
            });
        }

        req.project = project;
        next();

    } catch (error) {
        logger.error(`ProjectOwner Middleware Error: ${error.message}`);
        next(error);
    }
};


export const isProjectMemberOrOwner = async (req, res, next) => {
    try {
        const { id } = req.params;

     
        if (!req.user || !req.user._id) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const project = await getProject(id);

        if (!project) {
            return res.status(404).json({ message: "Project not found" });
        }

        const userId = req.user._id.toString();

        const isOwner = project.createdBy.toString() === userId;
        const isMember = project.members.some(
            m => m.toString() === userId
        );

        if (!isOwner && !isMember) {
            return res.status(403).json({
                message: "Access denied! You are not part of this project"
            });
        }

        req.project = project;
        next();

    } catch (error) {
        logger.error(`ProjectAccess Middleware Error: ${error.message}`);
        next(error);
    }
};