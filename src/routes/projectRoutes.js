import express from "express";
import rateLimit from "express-rate-limit";

import {
  createProject,
  getProjects,
  getProject,
  updateProject,
  deleteProject,
  addMember,
  removeMember
} from "../controllers/projectController.js";

import { verifyToken } from "../middlewares/authMiddleware.js"
import { isProjectOwner, isProjectMemberOrOwner } from "../middlewares/projectMiddleware.js";

const writeLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 100,
  message: "Too many requests, try again later"
});


const router = express.Router();

router.post("/", verifyToken, writeLimiter, createProject);
router.get("/", verifyToken, getProjects);
router.get("/:id", verifyToken, isProjectMemberOrOwner, getProject);
router.put("/:id", verifyToken, writeLimiter, isProjectOwner, updateProject);
router.delete("/:id", verifyToken, writeLimiter, isProjectOwner, deleteProject);
router.post("/:id/members", verifyToken, writeLimiter, isProjectOwner, addMember);
router.delete("/:id/members", verifyToken, writeLimiter, isProjectOwner, removeMember);

export default router;