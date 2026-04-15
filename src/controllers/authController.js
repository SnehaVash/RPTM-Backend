import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import logger from "../utils/logger.js";

export async function register(req, res, next) {
  try {
    let { name, email, password, role } = req.body;

    
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({ message: "Invalid input type" });
    }

    
    name = name.trim();
    email = email.trim().toLowerCase();
    password = password.trim();

    
    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    
    if (name.length < 2 || name.length > 50) {
      return res.status(400).json({ message: "Name must be 2-50 characters" });
    }

    if (email.length < 5 || email.length > 100) {
      return res.status(400).json({ message: "Invalid email length" });
    }

    if (password.length < 6 || password.length > 128) {
      return res.status(400).json({ message: "Password must be 6-128 characters" });
    }

    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    
    const allowedRoles = ["admin", "manager", "member"];
    if (role && !allowedRoles.includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: "User already exists" });
    }

    
    const hashedPassword = await bcrypt.hash(password, 10);

    
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || "member",
    });

    logger.info(`New user registered: ${email}`);

    
    const token = jwt.sign(
      { id: newUser._id, role: newUser.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(201).json({
      message: "User registered successfully",
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      },
    });

  } catch (error) {
    next(error);
  }
}



export async function login(req, res, next) {
  try {
    let { email, password } = req.body;


    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ message: "Invalid input type" });
    }

    
    email = email.trim().toLowerCase();
    password = password.trim();

    
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    
    if (email.length > 100 || password.length > 128) {
      return res.status(400).json({ message: "Invalid input size" });
    }

    
    const user = await User.findOne({ email });

    if (!user) {
      logger.warn(`Failed login attempt for email: ${email}`);
      return res.status(401).json({ message: "Invalid email or password" });
    }

    
    if (!user.isActive) {
      logger.warn(`Login attempt on deactivated account: ${email}`);
      return res.status(403).json({ message: "Account is deactivated" });
    }

    
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      logger.warn(`Wrong password attempt for email: ${email}`);
      return res.status(401).json({ message: "Invalid email or password" });
    }

    logger.info(`User logged in: ${email}`);

    
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error) {
    next(error);
  }
}