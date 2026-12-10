import mongoose from 'mongoose'
import { ATTRIBUTES, QUEST_REWARDS } from '../config/gameRules.js'

const questSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, minlength: 1, maxlength: 100 },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    difficulty: { type: String, enum: Object.keys(QUEST_REWARDS), required: true },
    attribute: { type: String, enum: ATTRIBUTES, required: true },
    xpReward: { type: Number, required: true, min: 0 },
    attributePoints: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['pending', 'completed'], default: 'pending', index: true },
    dueDate: { type: Date, default: null },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true },
)

questSchema.index({ user: 1, status: 1, createdAt: -1 })
questSchema.index({ user: 1, dueDate: 1 })

const Quest = mongoose.model('Quest', questSchema)

export default Quest
