import { Router } from 'express'
import { claimMission, listDailyMissions } from '../controllers/dailyMissionController.js'
import requireAuth from '../middleware/requireAuth.js'

const dailyMissionRouter = Router()

dailyMissionRouter.use(requireAuth)
dailyMissionRouter.get('/', listDailyMissions)
dailyMissionRouter.post('/:id/claim', claimMission)

export default dailyMissionRouter
