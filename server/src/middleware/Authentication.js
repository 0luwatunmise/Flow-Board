import jwt from "jsonwebtoken";
import { UnauthorisedError } from "../errors/errors.js";

const authentication = (req, res, next) => {
  const [scheme, token] = req.headers.authorization?.split(" ") ?? [];

  if (scheme !== "Bearer" || !token) {
    throw new UnauthorisedError("Authentication is required");
  }

  try {
    const payload = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    req.user = { userId: payload.userId, name: payload.name };
    next()
  } catch (error) {
    throw new UnauthorisedError("Invalid or expired access token");
  }
};

export default authentication;
