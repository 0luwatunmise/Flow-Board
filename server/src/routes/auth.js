import express from "express"
import { loginUser, logoutUser, refreshUser, registerUser } from "../controllers/auth.js"
import validate from "../middleware/validate.js";
import { registrationSchema, loginSchema } from "../schemas/validation-schemas.js";

const router = express.Router()

router.post('/register', validate(registrationSchema), registerUser)
router.post('/login', validate(loginSchema), loginUser)
router.post('/refresh', refreshUser)
router.post('/logout', logoutUser)

export default router
