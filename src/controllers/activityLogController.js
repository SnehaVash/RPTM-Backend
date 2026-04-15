import * as activityLogService from "../services/activityLogService.js";
import { successResponse } from "../utils/helpers.js";
import logger from "../utils/logger.js";
import mongoose from "mongoose";

export async function getProjectLogs(req, res, next) {
  try {
    const { id: projectId } = req.params;

    
    if (!projectId || typeof projectId !== "string") {
      return res.status(400).json({ message: "Project ID is required" });
    }

    
    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({ message: "Invalid project ID" });
    }

    
    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    
    const logs = await activityLogService.getProjectLogs(projectId);

    logger.info(
      `Activity logs fetched | project: ${projectId} | user: ${req.user.id}`
    );

    return successResponse(res, 200, "Activity logs fetched", { logs });

  } catch (error) {
    logger.error(`Error fetching activity logs: ${error.message}`);
    next(error);
  }
}