import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
//import path from "path";
//import http from 'http'

import connectDB from "./config/db.js";
import errorHandler from "./middleware/error-handler.js";
import authMiddleware from "./middleware/authMiddleware.js";
import authRouter from "./routes/auth.js";
import teamRouter from "./routes/team.js";
import boardRouter from "./routes/board.js";
import columnRouter from "./routes/column.js";
import cardRouter from "./routes/card.js";

//import { Server } from 'socket.io'

const app = express();
const PORT = process.env.PORT || 5001;

// Development CORS permits the Vite browser origin to send credentials.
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
// Auth routes handle login/registration/refresh; all other resource routes
// pass through authMiddleware before their team/board authorization layers.
app.use("/api/auth", authRouter);
app.use("/api/teams", authMiddleware, teamRouter);
app.use("/api/teams/:teamId/boards", authMiddleware, boardRouter);
app.use(
  "/api/teams/:teamId/boards/:boardId/columns",
  authMiddleware,
  columnRouter,
);
app.use("/api/teams/:teamId/boards/:boardId/cards", authMiddleware, cardRouter);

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
