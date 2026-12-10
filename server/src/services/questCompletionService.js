import DailyStat from '../models/DailyStat.js'
import Quest from '../models/Quest.js'
import User from '../models/User.js'
import {
  ACHIEVEMENTS,
  QUEST_REWARDS,
  getPreviousUtcDateKey,
  getUtcDateKey,
} from '../config/gameRules.js'

function createHttpError(message, statusCode) {
  const error = new Error(message)
  error.statusCode = statusCode
  return error
}

function calculateStreak(current, lastActiveDate, activityDate) {
  if (lastActiveDate >= activityDate) return current
  if (lastActiveDate === getPreviousUtcDateKey(activityDate)) return current + 1
  return 1
}

async function applyUserReward(userId, quest, reward, activityDate) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const currentUser = await User.findById(userId).select('+rewardedQuestIds')
    if (!currentUser) throw createHttpError('User not found.', 404)

    if (currentUser.rewardedQuestIds.some((id) => id.equals(quest._id))) {
      return currentUser
    }

    const nextStreak = calculateStreak(
      currentUser.streak.current,
      currentUser.streak.lastActiveDate,
      activityDate,
    )
    const updatedUser = await User.findOneAndUpdate(
      {
        _id: userId,
        rewardedQuestIds: { $ne: quest._id },
        'streak.lastActiveDate': currentUser.streak.lastActiveDate,
      },
      [
        {
          $set: {
            rewardedQuestIds: {
              $setUnion: [{ $ifNull: ['$rewardedQuestIds', []] }, [quest._id]],
            },
            totalXp: { $add: ['$totalXp', reward.xp] },
            level: {
              $add: [{ $floor: { $divide: [{ $add: ['$totalXp', reward.xp] }, 100] } }, 1],
            },
            totalQuestsCompleted: { $add: ['$totalQuestsCompleted', 1] },
            [`attributes.${quest.attribute}`]: {
              $add: [`$attributes.${quest.attribute}`, reward.attributePoints],
            },
            'streak.current': nextStreak,
            'streak.longest': { $max: ['$streak.longest', nextStreak] },
            'streak.lastActiveDate': {
              $max: [{ $ifNull: ['$streak.lastActiveDate', ''] }, activityDate],
            },
          },
        },
      ],
      { returnDocument: 'after', updatePipeline: true },
    )
    if (updatedUser) return updatedUser
  }

  throw createHttpError('Quest reward update conflicted. Please retry.', 409)
}

async function applyDailyStat(userId, quest, reward, today) {
  const filter = {
    user: userId,
    date: today,
    processedQuestIds: { $ne: quest._id },
  }
  const update = {
    $setOnInsert: { user: userId, date: today },
    $inc: { questsCompleted: 1, xpEarned: reward.xp },
    $addToSet: {
      attributesTrained: quest.attribute,
      processedQuestIds: quest._id,
    },
  }

  try {
    await DailyStat.updateOne(filter, update, { upsert: true })
  } catch (error) {
    if (error.code !== 11000) throw error
    await DailyStat.updateOne(filter, update)
  }

  return DailyStat.findOne({ user: userId, date: today })
}

async function unlockEligibleAchievements(user) {
  const eligible = ACHIEVEMENTS.filter((achievement) => {
    if (user.unlockedAchievements.some(({ key }) => key === achievement.key)) return false

    switch (achievement.key) {
      case 'first_quest':
        return user.totalQuestsCompleted >= 1
      case 'quests_10':
        return user.totalQuestsCompleted >= 10
      case 'streak_3':
        return user.streak.current >= 3
      case 'streak_7':
        return user.streak.current >= 7
      case 'level_5':
        return user.level >= 5
      case 'xp_500':
        return user.totalXp >= 500
      case 'specialist_10':
        return Object.values(user.attributes.toObject()).some((points) => points >= 10)
      default:
        return false
    }
  })

  const newlyUnlocked = []
  for (const achievement of eligible) {
    const result = await User.updateOne(
      { _id: user._id, 'unlockedAchievements.key': { $ne: achievement.key } },
      { $push: { unlockedAchievements: { key: achievement.key, unlockedAt: new Date() } } },
    )
    if (result.modifiedCount === 1) newlyUnlocked.push(achievement)
  }

  return newlyUnlocked
}

async function completeQuestForUser(userId, questId) {
  let quest = await Quest.findOneAndUpdate(
    { _id: questId, user: userId, status: 'pending' },
    { $set: { status: 'completed', completedAt: new Date() } },
    { returnDocument: 'after', runValidators: true },
  )
  let duplicateCompletion = false
  let dailyStatWasProcessed = false

  if (!quest) {
    quest = await Quest.findOne({ _id: questId, user: userId })
    if (!quest) return null
    duplicateCompletion = Boolean(await User.exists({
      _id: userId,
      rewardedQuestIds: quest._id,
    }))
    if (quest.status !== 'completed') {
      throw createHttpError('This quest has already been completed.', 409)
    }
  }

  const reward = QUEST_REWARDS[quest.difficulty]
  const activityDate = getUtcDateKey(quest.completedAt || new Date())
  if (duplicateCompletion) {
    dailyStatWasProcessed = Boolean(await DailyStat.exists({
      user: userId,
      date: activityDate,
      processedQuestIds: quest._id,
    }))
  }
  const user = await applyUserReward(userId, quest, reward, activityDate)
  const dailyStat = await applyDailyStat(userId, quest, reward, activityDate)
  const newlyUnlocked = await unlockEligibleAchievements(user)

  if (duplicateCompletion && dailyStatWasProcessed && newlyUnlocked.length === 0) {
    throw createHttpError('This quest has already been completed.', 409)
  }

  return { quest, user, dailyStat, newlyUnlocked }
}

export { calculateStreak, completeQuestForUser, unlockEligibleAchievements }
