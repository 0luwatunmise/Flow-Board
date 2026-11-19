import express from "express";
import {
  loginUser,
  logoutUser,
  refreshUser,
  registerUser,
  getUser,
} from "../controllers/auth.js";
import validation from "../middleware/validation.js";
import {
  registrationSchema,
  loginSchema,
} from "../schemas/validation-schemas.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", validation(registrationSchema), registerUser);
router.post("/login", validation(loginSchema), loginUser);
router.post("/refresh", refreshUser);
router.post("/logout", logoutUser);
router.get("/me", authMiddleware, getUser);

export default router;
