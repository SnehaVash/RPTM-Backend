import express from "express";
import rateLimit from "express-rate-limit";

import {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask
} from "../controllers/taskController.js";

import { verifyToken } from "../middlewares/authMiddleware.js";
import { isTaskCreator, isTaskAssigneeOrCreator } from "../middlewares/taskMiddleware.js";


const writeLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 100,
  message: "Too many requests, try again later"
});


const router = express.Router();

router.post("/", verifyToken, writeLimiter, createTask);
router.get("/", verifyToken, getTasks);
router.get("/:id", verifyToken, isTaskAssigneeOrCreator, getTaskById);
router.put("/:id", verifyToken, writeLimiter, isTaskAssigneeOrCreator, updateTask);
router.delete("/:id", verifyToken, writeLimiter, isTaskCreator, deleteTask);

export default router;