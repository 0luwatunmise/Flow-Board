import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
//import path from "path";
//import http from 'http'

import connectDB from "./config/db.js";
import errorHandler from "./middleware/error-handler.js";
import authRouter from "./routes/auth.js";
import userRouter from './routes/user.js'
//import { Server } from 'socket.io'

const app = express();
const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV !== "production") {
  app.use(
    cors({
      origin: "http://localhost:5173",
      credentials: true,
    }),
  );
}
app.use(express.json());
app.use(cookieParser());
//rateLimiter
app.use("/api/auth", authRouter);


app.use(errorHandler);

const start = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`server is listening on port ${PORT}....`);
    });
  } catch (error) {
    console.log(error);
  }
};
start();
