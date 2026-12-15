import jwt from "jsonwebtoken";
import { UnauthorisedError } from "../errors/errors.js";

const authMiddleware = (req, res, next) => {
  // Access tokens are verified on every protected API request.
  const [scheme, token] = req.headers.authorization?.split(" ") ?? [];

  if (scheme !== "Bearer" || !token) {
    throw new UnauthorisedError("Authentication is required");
  }

  try {
    const payload = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    req.user = { id: payload.userId};
    next()
  } catch (error) {
    throw new UnauthorisedError("Invalid or expired access token");
  }
};

export default authMiddleware;
