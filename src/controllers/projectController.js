import * as projectService from "../services/projectService.js";
import { successResponse, errorResponse } from "../utils/helpers.js";
import mongoose from "mongoose";

// helpers
function isEmpty(value) {
  return !value || value.trim() === "";
}

function isValidDate(date) {
  return !date || !isNaN(new Date(date).getTime());
}

const MAX_TITLE = 100;
const MAX_DESC = 500;

export async function createProject(req, res, next) {
  try {
    let { title, description, priority, startDate, endDate } = req.body;

 
    if (typeof title !== "string" || typeof description !== "string") {
      return errorResponse(res, 400, "Invalid input type");
    }

    title = title.trim();
    description = description.trim();

    if (isEmpty(title) || isEmpty(description)) {
      return errorResponse(res, 400, "Title and description are required");
    }

    if (title.length > MAX_TITLE) {
      return errorResponse(res, 400, "Title too long (max 100 chars)");
    }

    if (description.length > MAX_DESC) {
      return errorResponse(res, 400, "Description too long (max 500 chars)");
    }

    const allowedPriorities = ["low", "medium", "high"];
    if (priority && !allowedPriorities.includes(priority)) {
      return errorResponse(res, 400, "Invalid priority value");
    }

    if (!isValidDate(startDate) || !isValidDate(endDate)) {
      return errorResponse(res, 400, "Invalid date format");
    }

    const project = await projectService.createProject(
      { title, description, priority, startDate, endDate },
      req.user._id
    );

    return successResponse(res, 201, "Project created", { project });

  } catch (error) {
    next(error);
  }
}

export async function getProjects(req, res, next) {
  try {
    if (!req.user || !req.user._id) {
      return errorResponse(res, 401, "Unauthorized");
    }

    const projects = await projectService.getAllProjects(req.user._id);

    return successResponse(res, 200, "Projects fetched", { projects });

  } catch (error) {
    next(error);
  }
}

export async function getProject(req, res, next) {
  try {
    const { id } = req.params;

    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 400, "Invalid project ID");
    }

    const project = await projectService.getProjectById(id);

    if (!project) {
      return errorResponse(res, 404, "Project not found");
    }

    const userId = req.user._id.toString();

    const isMember = project.members.some(
      m => m._id.toString() === userId
    );

    const isOwner = project.createdBy._id.toString() === userId;

    if (!isMember && !isOwner) {
      return errorResponse(res, 403, "Access denied");
    }

    return successResponse(res, 200, "Project fetched", { project });

  } catch (error) {
    next(error);
  }
}

export async function updateProject(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 400, "Invalid project ID");
    }

    let { title, description, priority, status, startDate, endDate } = req.body;

    const updates = {};

    if (title !== undefined) {
      if (typeof title !== "string") {
        return errorResponse(res, 400, "Invalid title");
      }
      title = title.trim();

      if (isEmpty(title)) {
        return errorResponse(res, 400, "Title cannot be empty");
      }

      if (title.length > MAX_TITLE) {
        return errorResponse(res, 400, "Title too long");
      }

      updates.title = title;
    }

    if (description !== undefined) {
      if (typeof description !== "string") {
        return errorResponse(res, 400, "Invalid description");
      }

      description = description.trim();

      if (isEmpty(description)) {
        return errorResponse(res, 400, "Description cannot be empty");
      }

      if (description.length > MAX_DESC) {
        return errorResponse(res, 400, "Description too long");
      }

      updates.description = description;
    }

    const allowedPriorities = ["low", "medium", "high"];
    if (priority !== undefined) {
      if (!allowedPriorities.includes(priority)) {
        return errorResponse(res, 400, "Invalid priority value");
      }
      updates.priority = priority;
    }

    if (status !== undefined) {
      updates.status = status;
    }

    if (startDate !== undefined || endDate !== undefined) {
      if (!isValidDate(startDate) || !isValidDate(endDate)) {
        return errorResponse(res, 400, "Invalid date format");
      }
      updates.startDate = startDate;
      updates.endDate = endDate;
    }

    if (Object.keys(updates).length === 0) {
      return errorResponse(res, 400, "No valid fields to update");
    }

    const project = await projectService.updateProject(id, updates);

    if (!project) {
      return errorResponse(res, 404, "Project not found");
    }

    return successResponse(res, 200, "Project updated", { project });

  } catch (error) {
    next(error);
  }
}

export async function deleteProject(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 400, "Invalid project ID");
    }

    await projectService.deleteProject(id);

    return successResponse(res, 200, "Project and related tasks deleted");

  } catch (error) {
    next(error);
  }
}

export async function addMember(req, res, next) {
  try {
    const { id } = req.params;
    const { memberId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(memberId)) {
      return errorResponse(res, 400, "Invalid ID");
    }

    const project = await projectService.addMember(id, memberId);

    if (!project) {
      return errorResponse(res, 404, "Project not found");
    }

    return successResponse(res, 200, "Member added successfully", { project });

  } catch (error) {
    next(error);
  }
}

export async function removeMember(req, res, next) {
  try {
    const { id } = req.params;
    const { memberId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(memberId)) {
      return errorResponse(res, 400, "Invalid ID");
    }

    const project = await projectService.removeMember(id, memberId);

    if (!project) {
      return errorResponse(res, 404, "Project not found");
    }

    return successResponse(res, 200, "Member removed successfully", { project });

  } catch (error) {
    next(error);
  }
}