import mongoose from 'mongoose'
import { QUEST_REWARDS } from '../config/gameRules.js'
import Quest from '../models/Quest.js'
import { completeQuestForUser } from '../services/questCompletionService.js'

function createHttpError(message, statusCode) {
  const error = new Error(message)
  error.statusCode = statusCode
  return error
}

function getQuestReward(difficulty) {
  return QUEST_REWARDS[difficulty]
}

async function createQuest(request, response, next) {
  try {
    const data = request.validatedBody
    const reward = getQuestReward(data.difficulty)
    const quest = await Quest.create({
      ...data,
      user: request.user._id,
      xpReward: reward.xp,
      attributePoints: reward.attributePoints,
    })
    response.status(201).json({ quest })
  } catch (error) {
    next(error)
  }
}

async function listQuests(request, response, next) {
  try {
    const { status, difficulty, attribute, search, sortBy, order } =
      request.validatedQuery
    const filter = { user: request.user._id }
    if (status) filter.status = status
    if (difficulty) filter.difficulty = difficulty
    if (attribute) filter.attribute = attribute
    if (search) filter.title = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' }

    const sort = { [sortBy]: order === 'asc' ? 1 : -1 }
    sort._id = order === 'asc' ? 1 : -1
    const quests = await Quest.find(filter).sort(sort)
    response.status(200).json({ quests })
  } catch (error) {
    next(error)
  }
}

async function getQuest(request, response, next) {
  try {
    if (!mongoose.isValidObjectId(request.params.id)) {
      return next(createHttpError('Invalid quest id.', 400))
    }
    const quest = await Quest.findOne({ _id: request.params.id, user: request.user._id })
    if (!quest) return next(createHttpError('Quest not found.', 404))
    response.status(200).json({ quest })
  } catch (error) {
    next(error)
  }
}

async function updateQuest(request, response, next) {
  try {
    const { id } = request.params
    if (!mongoose.isValidObjectId(id)) {
      return next(createHttpError('Invalid quest id.', 400))
    }

    const existing = await Quest.findOne({ _id: id, user: request.user._id })
    if (!existing) return next(createHttpError('Quest not found.', 404))
    if (existing.status !== 'pending') {
      return next(createHttpError('Completed quests cannot be edited.', 409))
    }

    const updates = request.validatedBody
    const difficulty = updates.difficulty || existing.difficulty
    const reward = getQuestReward(difficulty)
    const quest = await Quest.findOneAndUpdate(
      { _id: id, user: request.user._id, status: 'pending' },
      {
        $set: {
          ...updates,
          xpReward: reward.xp,
          attributePoints: reward.attributePoints,
        },
      },
      { returnDocument: 'after', runValidators: true },
    )
    if (!quest) {
      return next(createHttpError('Quest has already been completed.', 409))
    }
    response.status(200).json({ quest })
  } catch (error) {
    next(error)
  }
}

async function deleteQuest(request, response, next) {
  try {
    const { id } = request.params
    if (!mongoose.isValidObjectId(id)) {
      return next(createHttpError('Invalid quest id.', 400))
    }
    const quest = await Quest.findOneAndDelete({
      _id: id,
      user: request.user._id,
      status: 'pending',
    })
    if (quest) return response.status(200).json({ message: 'Quest deleted.' })

    const ownedQuest = await Quest.exists({ _id: id, user: request.user._id })
    if (!ownedQuest) return next(createHttpError('Quest not found.', 404))
    return next(createHttpError('Completed quests cannot be deleted.', 409))
  } catch (error) {
    next(error)
  }
}

async function completeQuest(request, response, next) {
  try {
    const { id } = request.params
    if (!mongoose.isValidObjectId(id)) {
      return next(createHttpError('Invalid quest id.', 400))
    }
    const result = await completeQuestForUser(request.user._id, id)
    if (!result) return next(createHttpError('Quest not found.', 404))

    response.status(200).json({
      quest: result.quest,
      player: {
        totalXp: result.user.totalXp,
        level: result.user.level,
        attributes: result.user.attributes,
        streak: result.user.streak,
        totalQuestsCompleted: result.user.totalQuestsCompleted,
      },
      dailyStat: result.dailyStat,
      unlockedAchievements: result.newlyUnlocked,
    })
  } catch (error) {
    next(error)
  }
}

export { completeQuest, createQuest, deleteQuest, getQuest, listQuests, updateQuest }
