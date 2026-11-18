import express from "express"
import { loginUser, registerUser } from "../controllers/auth.js"
import validate from "../middleware/validate.js";
import { registrationSchema, loginSchema } from "../schemas/validation-schemas.js";

const router = express.Router()

router.post('/register', validate(registrationSchema), registerUser)
router.post('/login', validate(loginSchema), loginUser)

export default router