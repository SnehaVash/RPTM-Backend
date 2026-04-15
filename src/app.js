import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

import authRoutes from "./routes/authRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import activityLogRoutes from "./routes/activityLogRoutes.js";

import errorMiddleware from "./middlewares/errorMiddleware.js";

const app = express();


app.use(helmet());


app.use(cors({
  origin: process.env.CLIENT_URL || "*",
  credentials: true
}));


const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300, 
  message: "Too many requests, please try again later"
});
app.use(globalLimiter);


app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));


app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/logs", activityLogRoutes);


app.use(errorMiddleware);

export default app;