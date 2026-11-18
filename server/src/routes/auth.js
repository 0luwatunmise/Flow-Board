import express from "express"
import { loginUser, logoutUser, refreshUser, registerUser } from "../controllers/auth.js"
import validation from "../middleware/validation.js";
import { registrationSchema, loginSchema } from "../schemas/validation-schemas.js";


const router = express.Router()


router.post('/register', validation(registrationSchema), registerUser)
router.post('/login', validation(loginSchema), loginUser)
router.post('/refresh', refreshUser)
router.post('/logout', logoutUser)

export default router
