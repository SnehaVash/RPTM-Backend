import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 50
    },

    email: {
        type: String,
        required: true,
        unique: true,   
        lowercase: true,
        trim: true,
        minlength: 5,
        maxlength: 100,
        match: [/^\S+@\S+\.\S+$/, "Please use a valid email address"]
    },

    password: {
        type: String,
        required: true,
        minlength: 6,
        maxlength: 128  
    },

    role: {
        type: String,
        enum: ["admin", "manager", "member"],
        default: "member"
    },

    isActive: {
        type: Boolean,
        default: true
    }

}, { timestamps: true });

const User = mongoose.model('User', userSchema);

export default User;