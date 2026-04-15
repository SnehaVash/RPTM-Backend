import express from "express";
import { getNotifications, markAsRead, markAllAsRead } from "../controllers/notificationController.js";
import { verifyToken } from "../middlewares/authMiddleware.js";
import rateLimit from "express-rate-limit";

const router = express.Router();

const writeLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 100,
  message: "Too many requests, try again later"
});


router.get("/", verifyToken, getNotifications);
router.put("/read-all", verifyToken, writeLimiter, markAllAsRead);
router.put("/:id/read", verifyToken, writeLimiter, markAsRead);

export default router;