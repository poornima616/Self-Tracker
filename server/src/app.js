import './config/env.js'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import express from 'express'
import { rateLimit } from 'express-rate-limit'
import helmet from 'helmet'
import authRouter from './routes/authRoutes.js'
import dailyMissionRouter from './routes/dailyMissionRoutes.js'
import questRouter from './routes/questRoutes.js'
import playerRouter from './routes/playerRoutes.js'
import statsRouter from './routes/statsRoutes.js'
import errorHandler from './middleware/errorHandler.js'
import notFound from './middleware/notFound.js'
import healthRouter from './routes/healthRoutes.js'

const app = express()

app.use(helmet())
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  }),
)
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
  }),
)
app.use(express.json({ limit: '10kb' }))
app.use(cookieParser())

app.use('/api/auth', authRouter)
app.use('/api/daily-missions', dailyMissionRouter)
app.use('/api/player', playerRouter)
app.use('/api/quests', questRouter)
app.use('/api/stats', statsRouter)
app.use('/api/health', healthRouter)
app.use(notFound)
app.use(errorHandler)

export default app
