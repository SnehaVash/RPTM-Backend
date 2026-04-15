import mongoose from "mongoose";

const projectSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 100
    },

    description: {
        type: String,
        required: true,
        trim: true,
        minlength: 10,
        maxlength: 2000
    },

    status: {
        type: String,
        enum: ["To-Do", "In Progress", "Done"],
        default: "To-Do"
    },

    startDate: Date,
    endDate: Date,

    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    members: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }],

    priority: {
        type: String,
        enum: ["low", "medium", "high"],
        default: "medium"
    }

}, { timestamps: true });

const Project = mongoose.model('Project', projectSchema);

export default Project;