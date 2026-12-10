import { DAILY_MISSIONS, calculateLevelProgress, getUtcDateKey } from '../config/gameRules.js'
import DailyStat from '../models/DailyStat.js'
import User from '../models/User.js'
import { unlockEligibleAchievements } from './questCompletionService.js'

function getMissionProgress(mission, dailyStat) {
  if (!dailyStat) return 0
  if (mission.id === 'attribute_explorer') return dailyStat.attributesTrained.length
  return dailyStat.questsCompleted
}

function getMissionStatus(dailyStat) {
  return DAILY_MISSIONS.map((mission) => {
    const progress = getMissionProgress(mission, dailyStat)
    return {
      ...mission,
      progress: Math.min(progress, mission.goal),
      completed: progress >= mission.goal,
      claimed: dailyStat?.claimedMissions.includes(mission.id) || false,
    }
  })
}

async function getDailyMissions(userId) {
  const date = getUtcDateKey()
  const dailyStat = await DailyStat.findOne({ user: userId, date })
  return { date, missions: getMissionStatus(dailyStat) }
}

async function claimDailyMission(userId, missionId) {
  const mission = DAILY_MISSIONS.find(({ id }) => id === missionId)
  if (!mission) {
    const error = new Error('Daily mission not found.')
    error.statusCode = 404
    throw error
  }

  const date = getUtcDateKey()
  const dailyStat = await DailyStat.findOne({ user: userId, date })
  const progress = getMissionProgress(mission, dailyStat)
  if (!dailyStat || progress < mission.goal) {
    const error = new Error('Complete the mission requirements before claiming its reward.')
    error.statusCode = 409
    throw error
  }

  const rewardKey = `${date}:${mission.id}`
  const alreadyClaimed = dailyStat.claimedMissions.includes(mission.id)
  if (!alreadyClaimed) {
    await DailyStat.updateOne(
      { _id: dailyStat._id, claimedMissions: { $ne: mission.id } },
      {
        $addToSet: { claimedMissions: mission.id },
        $inc: { xpEarned: mission.rewardXp },
      },
    )
  }

  const updatedUser = await User.findOneAndUpdate(
    { _id: userId, dailyMissionRewardIds: { $ne: rewardKey } },
    [
      {
        $set: {
          dailyMissionRewardIds: {
            $setUnion: [{ $ifNull: ['$dailyMissionRewardIds', []] }, [rewardKey]],
          },
          totalXp: { $add: ['$totalXp', mission.rewardXp] },
          level: {
            $add: [
              { $floor: { $divide: [{ $add: ['$totalXp', mission.rewardXp] }, 100] } },
              1,
            ],
          },
        },
      },
    ],
    { returnDocument: 'after', updatePipeline: true },
  )

  const user = updatedUser || await User.findById(userId)
  if (!user) throw new Error('Unable to apply the daily mission reward.')

  const newlyUnlocked = await unlockEligibleAchievements(user)
  const updatedDailyStat = await DailyStat.findOne({ user: userId, date })
  if (!updatedUser) {
    const error = new Error('This daily mission has already been claimed.')
    error.statusCode = 409
    throw error
  }

  return {
    mission: { ...mission, progress: mission.goal, completed: true, claimed: true },
    player: {
      totalXp: user.totalXp,
      level: user.level,
      xpProgress: calculateLevelProgress(user.totalXp),
    },
    dailyStat: updatedDailyStat,
    unlockedAchievements: newlyUnlocked,
  }
}

export { claimDailyMission, getDailyMissions }
