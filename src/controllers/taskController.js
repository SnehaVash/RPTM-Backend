import * as taskService from "../services/taskService.js";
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
const MAX_DESC = 1000;

export async function createTask(req, res, next) {
  try {
    let { title, description, status, priority, projectId, assignedTo, dueDate } = req.body;


    if (!req.user || !req.user._id) {
      return errorResponse(res, 401, "Unauthorized");
    }

  
    if (typeof title !== "string") {
      return errorResponse(res, 400, "Invalid title");
    }

    title = title.trim();
    description = description?.trim();


    if (isEmpty(title) || !projectId) {
      return errorResponse(res, 400, "Title and project are required");
    }


    if (title.length > MAX_TITLE) {
      return errorResponse(res, 400, "Title too long");
    }

    if (description && description.length > MAX_DESC) {
      return errorResponse(res, 400, "Description too long");
    }

   
    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return errorResponse(res, 400, "Invalid project ID");
    }

    if (assignedTo && !mongoose.Types.ObjectId.isValid(assignedTo)) {
      return errorResponse(res, 400, "Invalid assigned user ID");
    }


    const allowedStatus = ["pending", "in-progress", "completed"];
    const allowedPriority = ["low", "medium", "high"];

    if (status && !allowedStatus.includes(status)) {
      return errorResponse(res, 400, "Invalid status");
    }

    if (priority && !allowedPriority.includes(priority)) {
      return errorResponse(res, 400, "Invalid priority");
    }

  
    if (!isValidDate(dueDate)) {
      return errorResponse(res, 400, "Invalid due date");
    }

    const task = await taskService.createTask(
      {
        title,
        description,
        status,
        priority,
        project: projectId,
        assignedTo,
        dueDate
      },
      req.user._id
    );

    return successResponse(res, 201, "Task created successfully", { task });

  } catch (error) {
    next(error);
  }
}

export async function getTasks(req, res, next) {
  try {
    const { projectId } = req.query;

    if (!projectId || !mongoose.Types.ObjectId.isValid(projectId)) {
      return errorResponse(res, 400, "Valid projectId is required");
    }

    const tasks = await taskService.getAllTasks(projectId);

    return successResponse(res, 200, "Tasks fetched", { tasks });

  } catch (error) {
    next(error);
  }
}

export async function getTaskById(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 400, "Invalid task ID");
    }

    const task = await taskService.getTaskById(id);

    if (!task) {
      return errorResponse(res, 404, "Task not found");
    }

    return successResponse(res, 200, "Task fetched", { task });

  } catch (error) {
    next(error);
  }
}

export async function updateTask(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 400, "Invalid task ID");
    }

    let { title, description, status, priority, assignedTo, dueDate } = req.body;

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

      if (description.length > MAX_DESC) {
        return errorResponse(res, 400, "Description too long");
      }

      updates.description = description;
    }

    const allowedStatus = ["pending", "in-progress", "completed"];
    if (status !== undefined) {
      if (!allowedStatus.includes(status)) {
        return errorResponse(res, 400, "Invalid status");
      }
      updates.status = status;
    }

    const allowedPriority = ["low", "medium", "high"];
    if (priority !== undefined) {
      if (!allowedPriority.includes(priority)) {
        return errorResponse(res, 400, "Invalid priority");
      }
      updates.priority = priority;
    }

    if (assignedTo !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(assignedTo)) {
        return errorResponse(res, 400, "Invalid assigned user ID");
      }
      updates.assignedTo = assignedTo;
    }

    if (dueDate !== undefined) {
      if (!isValidDate(dueDate)) {
        return errorResponse(res, 400, "Invalid due date");
      }
      updates.dueDate = dueDate;
    }

    if (Object.keys(updates).length === 0) {
      return errorResponse(res, 400, "No valid fields to update");
    }

    const task = await taskService.updateTask(id, updates);

    if (!task) {
      return errorResponse(res, 404, "Task not found");
    }

    return successResponse(res, 200, "Task updated successfully", { task });

  } catch (error) {
    next(error);
  }
}

export async function deleteTask(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 400, "Invalid task ID");
    }

    await taskService.deleteTask(id);

    return successResponse(res, 200, "Task deleted successfully");

  } catch (error) {
    next(error);
  }
}