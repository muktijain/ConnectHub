import express from "express";
import mongoose from "mongoose";
import { createServer } from "node:http";
import { Server } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";

import {connectToSocket} from "./controllers/socketManager.js";
import {login, register} from "./controllers/users.controller.js";
import userRoutes from "./routes/users.route.js";

dotenv.config();

const app = express();
const server = createServer(app);
// const io = connectToSocket(server);
const corsOptions = {
    origin: "*",  // Allow requests from this origin
    // origin: "https://connecthubb-1rma.onrender.com",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
};
app.use(cors(corsOptions));  // Enable CORS for all routes with specified options
app.use(express.json({limit: "40kb"}));  //limit the size of incoming JSON payloads to 40kb
app.use(express.urlencoded({limit: "40kb", extended: true})); //limit the size of incoming URL-encoded payloads to 40kb and allow for rich objects and arrays to be encoded into the URL-encoded format

const MONGO_URL = process.env.MONGO_URL;
app.set("port", process.env.PORT || 5000);

app.use("/api/v1/users", userRoutes);
const io = connectToSocket(server);

const startServer = async () => {
    try {
        server.listen(app.get("port"), () => {
            // server.listen(5000, '0.0.0.0', () => {

            console.log("Server is running on port " + app.get("port"));
        });
        await mongoose.connect(MONGO_URL);
        console.log("connected to database");
    } catch (error) {
        console.error("Error starting server:", error);
    }
};

startServer();
