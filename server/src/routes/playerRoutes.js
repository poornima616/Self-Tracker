import { Router } from 'express'
import {
  getPlayerActivity,
  getPlayerProfile,
  getPlayerStats,
} from '../controllers/playerController.js'
import requireAuth from '../middleware/requireAuth.js'

const playerRouter = Router()

playerRouter.use(requireAuth)
playerRouter.get('/profile', getPlayerProfile)
playerRouter.get('/stats', getPlayerStats)
playerRouter.get('/activity', getPlayerActivity)

export default playerRouter
