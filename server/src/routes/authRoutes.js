import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import {
  getCurrentUser,
  login,
  logout,
  register,
} from '../controllers/authController.js'
import optionalAuth from '../middleware/optionalAuth.js'
import validateRequest from '../middleware/validateRequest.js'
import { loginSchema, registerSchema } from '../validators/authSchemas.js'

const authRouter = Router()
const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
})

authRouter.post('/register', authRateLimit, validateRequest(registerSchema), register)
authRouter.post('/login', authRateLimit, validateRequest(loginSchema), login)
authRouter.post('/logout', logout)
authRouter.get('/me', optionalAuth, getCurrentUser)

export default authRouter
