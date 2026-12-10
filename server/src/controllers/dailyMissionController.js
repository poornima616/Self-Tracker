import { claimDailyMission, getDailyMissions } from '../services/dailyMissionService.js'

async function listDailyMissions(request, response, next) {
  try {
    response.status(200).json(await getDailyMissions(request.user._id))
  } catch (error) {
    next(error)
  }
}

async function claimMission(request, response, next) {
  try {
    response.status(200).json(
      await claimDailyMission(request.user._id, request.params.id),
    )
  } catch (error) {
    next(error)
  }
}

export { claimMission, listDailyMissions }
