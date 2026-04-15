import Project from "../models/project.model.js";
import Task from "../models/task.model.js";
import User from "../models/user.model.js";

export async function getDashboard(req, res, next) {
  try {
   
    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userId = req.user._id;
    const userRole = req.user.role;

    
    if (userRole === "manager") {

      // ✅ GET PROJECT IDS ONCE (IMPORTANT OPTIMIZATION)
      const projectIds = await Project.find({ createdBy: userId }).distinct("_id");

      const [totalProjects, totalTasks, completedTasks, inProgressTasks, upcomingDeadlines, members] =
        await Promise.all([

          Project.countDocuments({ createdBy: userId }),

          Task.countDocuments({ project: { $in: projectIds } }),

          Task.countDocuments({
            status: "completed",
            project: { $in: projectIds }
          }),

          Task.countDocuments({
            status: "in-progress",
            project: { $in: projectIds }
          }),

          Task.find({
            dueDate: { $gte: new Date() },
            project: { $in: projectIds }
          })
            .sort({ dueDate: 1 })
            .limit(5)
            .select("title dueDate status"),

          User.find({ isActive: true, role: "member" })
            .select("name email")
        ]);

      return res.status(200).json({
        role: "manager",
        totalProjects,
        totalTasks,
        completedTasks,
        inProgressTasks,
        upcomingDeadlines,
        members
      });

    }

    
    const [myTasks, myCompletedTasks, myInProgressTasks, myUpcomingDeadlines] =
      await Promise.all([

        Task.countDocuments({ assignedTo: userId }),

        Task.countDocuments({
          assignedTo: userId,
          status: "completed"
        }),

        Task.countDocuments({
          assignedTo: userId,
          status: "in-progress"
        }),

        Task.find({
          assignedTo: userId,
          dueDate: { $gte: new Date() }
        })
          .sort({ dueDate: 1 })
          .limit(5)
          .select("title dueDate status")
      ]);

    return res.status(200).json({
      role: "member",
      myTasks,
      myCompletedTasks,
      myInProgressTasks,
      myUpcomingDeadlines
    });

  } catch (error) {
    next(error);
  }
}