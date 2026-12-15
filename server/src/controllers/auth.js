import User from "../models/Auth.js";
import { StatusCodes } from "http-status-codes";
import jwt from "jsonwebtoken";

import {
  BadRequestError,
  NotFoundError,
  UnauthorisedError,
} from "../errors/errors.js";

const formatAuthUser = (user) => ({
  // Only send the public user shape; password hashes never leave the API.
  userId: user._id,
  name: user.name,
  email: user.email,
});

export const registerUser = async (req, res) => {
  const { name, email, password } = req.body;
  const user = await User.create({ name, email, password });
  res.status(StatusCodes.CREATED).json({
    user: formatAuthUser(user),
  });
};

export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new BadRequestError("Please provide email and password");
  }
  const user = await User.findOne({ email });
  if (!user) {
    throw new UnauthorisedError("Invalid Credentials");
  }
  const isPasswordCorrect = await user.comparePassword(password);
  if (!isPasswordCorrect) {
    throw new UnauthorisedError("Invalid Credentials");
  }

  const accessToken = user.createAccessToken();
  const refreshToken = user.createRefreshToken();

  // The refresh token is HTTP-only; only the short-lived access token is
  // returned to browser JavaScript.
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.status(StatusCodes.OK).json({
    user: formatAuthUser(user),
    accessToken,
  });
};

export const getUser = async (req, res) => {
  const user = await User.findById(req.user.id).select("-password");

  if (!user) {
    throw new NotFoundError("User no longer exists");
  }

  res.status(StatusCodes.OK).json({ user: formatAuthUser(user) });
};

export const refreshUser = async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;
  if (!refreshToken) {
    throw new UnauthorisedError("Refresh token is required");
  }

  let payload;
  try {
    payload = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
  } catch {
    throw new UnauthorisedError("Invalid or expired refresh token");
  }

  const user = await User.findById(payload.userId).select("-password");
  if (!user) {
    throw new UnauthorisedError("Invalid or expired refresh token");
  }
  const accessToken = user.createAccessToken();

  res.status(StatusCodes.OK).json({
    user: formatAuthUser(user),
    accessToken,
  });
};

export const logoutUser = async (req, res) => {
  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });

  res.status(StatusCodes.OK).json({ message: "Logged out successfully" });
};
