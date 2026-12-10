import {
  ACHIEVEMENTS,
  ATTRIBUTES,
  DAILY_MISSIONS,
  calculateLevelProgress,
  getUtcDateKey,
  getUtcDateKeyOffset,
} from '../config/gameRules.js'
import DailyStat from '../models/DailyStat.js'
import Quest from '../models/Quest.js'
import { getProfile } from './playerController.js'
import { getDailyMissions } from '../services/dailyMissionService.js'

function getAchievementCollection(user) {
  const unlocked = new Map(
    user.unlockedAchievements.map((achievement) => [achievement.key, achievement.unlockedAt]),
  )
  return ACHIEVEMENTS.map((achievement) => ({
    ...achievement,
    unlocked: unlocked.has(achievement.key),
    unlockedAt: unlocked.get(achievement.key) || null,
  }))
}

async function getDashboard(request, response, next) {
  try {
    const userId = request.user._id
    const today = getUtcDateKey()
    const dates = Array.from({ length: 7 }, (_value, index) =>
      getUtcDateKeyOffset(today, index - 6),
    )
    const [pending, completed, recentQuests, dailyRecords, dailyMissions] =
      await Promise.all([
        Quest.countDocuments({ user: userId, status: 'pending' }),
        Quest.countDocuments({ user: userId, status: 'completed' }),
        Quest.find({ user: userId }).sort({ createdAt: -1 }).limit(5).lean(),
        DailyStat.find({ user: userId, date: { $in: dates } }).lean(),
        getDailyMissions(userId),
      ])

    const recordsByDate = new Map(dailyRecords.map((record) => [record.date, record]))
    const weeklyXp = dates.map((date) => ({
      date,
      xp: recordsByDate.get(date)?.xpEarned || 0,
    }))
    const profile = getProfile(request.user)

    response.status(200).json({
      player: profile,
      quests: { pending, completed, total: pending + completed },
      today: recordsByDate.get(today) || {
        date: today,
        questsCompleted: 0,
        xpEarned: 0,
        attributesTrained: [],
        claimedMissions: [],
      },
      dailyMissions: dailyMissions.missions,
      recentQuests,
      attributes: ATTRIBUTES.map((attribute) => ({
        name: attribute,
        points: request.user.attributes[attribute],
      })),
      achievements: getAchievementCollection(request.user)
        .filter((achievement) => achievement.unlocked)
        .slice(0, 3),
      weeklyXp,
      levelProgress: calculateLevelProgress(request.user.totalXp),
    })
  } catch (error) {
    next(error)
  }
}

async function getAchievements(request, response) {
  response.status(200).json({ achievements: getAchievementCollection(request.user) })
}

async function getStatistics(request, response, next) {
  try {
    const userId = request.user._id
    const [pending, completed, activity] = await Promise.all([
      Quest.countDocuments({ user: userId, status: 'pending' }),
      Quest.countDocuments({ user: userId, status: 'completed' }),
      DailyStat.find({ user: userId }).sort({ date: -1 }).limit(30).lean(),
    ])
    response.status(200).json({
      quests: { pending, completed, total: pending + completed },
      activity: activity.reverse(),
      achievements: getAchievementCollection(request.user),
      attributes: ATTRIBUTES.map((attribute) => ({
        name: attribute,
        points: request.user.attributes[attribute],
      })),
      dailyMissions: DAILY_MISSIONS,
    })
  } catch (error) {
    next(error)
  }
}

export { getAchievements, getDashboard, getStatistics }
