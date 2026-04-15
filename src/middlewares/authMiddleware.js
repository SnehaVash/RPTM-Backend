import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

export const verifyToken = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({ message: "Authorization token missing or malformed" });
        }

        const token = authHeader.split(" ")[1];

        
        if (!token) {
            return res.status(401).json({ message: "Token not provided" });
        }

        
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        
        const user = await User.findById(decoded.id)
            .select("_id name email role isActive");

        if (!user) {
            return res.status(401).json({ message: "User not found" });
        }

        
        if (!user.isActive) {
            return res.status(403).json({ message: "Account is deactivated" });
        }

        
        req.user = user;

        next();

    } catch (err) {
        
        if (err.name === "TokenExpiredError") {
            return res.status(401).json({ message: "Token expired" });
        }

        return res.status(401).json({ message: "Invalid token" });
    }
};