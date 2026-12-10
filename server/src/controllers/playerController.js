import Quest from '../models/Quest.js'
import DailyStat from '../models/DailyStat.js'
import { calculateLevelProgress, getUtcDateKey, getUtcDateKeyOffset } from '../config/gameRules.js'

function getCurrentStreak(streak) {
  const today = getUtcDateKey()
  const yesterday = getUtcDateKeyOffset(today, -1)
  return streak.lastActiveDate === today || streak.lastActiveDate === yesterday
    ? streak.current
    : 0
}

function getProfile(user) {
  return {
    id: user._id.toString(),
    username: user.username,
    email: user.email,
    totalXp: user.totalXp,
    level: calculateLevelProgress(user.totalXp).level,
    xpProgress: calculateLevelProgress(user.totalXp),
    attributes: user.attributes,
    streak: {
      current: getCurrentStreak(user.streak),
      longest: user.streak.longest,
      lastActiveDate: user.streak.lastActiveDate,
    },
    totalQuestsCompleted: user.totalQuestsCompleted,
    unlockedAchievements: user.unlockedAchievements,
  }
}

async function getPlayerProfile(request, response) {
  response.status(200).json({ player: getProfile(request.user) })
}

async function getPlayerStats(request, response, next) {
  try {
    const [pendingQuests, completedQuests, todayStat] = await Promise.all([
      Quest.countDocuments({ user: request.user._id, status: 'pending' }),
      Quest.countDocuments({ user: request.user._id, status: 'completed' }),
      DailyStat.findOne({ user: request.user._id, date: getUtcDateKey() }),
    ])
    response.status(200).json({
      totalQuests: pendingQuests + completedQuests,
      pendingQuests,
      completedQuests,
      today: {
        questsCompleted: todayStat?.questsCompleted || 0,
        xpEarned: todayStat?.xpEarned || 0,
      },
    })
  } catch (error) {
    next(error)
  }
}

async function getPlayerActivity(request, response, next) {
  try {
    const today = getUtcDateKey()
    const dates = Array.from({ length: 7 }, (_value, index) =>
      getUtcDateKeyOffset(today, index - 6),
    )
    const records = await DailyStat.find({
      user: request.user._id,
      date: { $in: dates },
    }).lean()
    const byDate = new Map(records.map((record) => [record.date, record]))
    const activity = dates.map((date) => {
      const record = byDate.get(date)
      return {
        date,
        questsCompleted: record?.questsCompleted || 0,
        xpEarned: record?.xpEarned || 0,
      }
    })
    response.status(200).json({ activity })
  } catch (error) {
    next(error)
  }
}

export { getPlayerActivity, getPlayerProfile, getPlayerStats, getProfile }
