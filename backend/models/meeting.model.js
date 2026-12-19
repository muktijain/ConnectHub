import mongoose, { Schema } from "mongoose";

const meetingSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true,
    },
    meetingCode: {
        type: String,
        required: true,
        unique: true,
    },
    meetingName: {
        type: String,
        required: true,
    },
    date: {
        type: Date,
        default: Date.now,
        required: true,
    },
    duration: {
        type: Number,
        default: 0,
        required: true,
    }

});

const Meeting = mongoose.model("Meeting", meetingSchema);

export { Meeting };