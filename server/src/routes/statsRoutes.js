import { Router } from 'express'
import {
  getAchievements,
  getDashboard,
  getStatistics,
} from '../controllers/statsController.js'
import requireAuth from '../middleware/requireAuth.js'

const statsRouter = Router()

statsRouter.use(requireAuth)
statsRouter.get('/dashboard', getDashboard)
statsRouter.get('/achievements', getAchievements)
statsRouter.get('/', getStatistics)

export default statsRouter
