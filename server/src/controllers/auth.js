import User from "../models/User.js";
import { StatusCodes } from "http-status-codes";

import { BadRequestError, UnauthorisedError } from "../errors/errors.js";

export const registerUser = async (req, res) => {
  const { name, email, password } = req.body;
  const user = await User.create({ name, email, password });
  res.status(StatusCodes.CREATED).json({
    user: { userId: user._id, name: user.name, email: user.email },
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

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.status(StatusCodes.OK).json({
    user: { userId: user._id, name: user.name, email: user.email },
    accessToken,
  });
};
