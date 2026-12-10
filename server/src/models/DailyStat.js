import mongoose from 'mongoose'
import { ATTRIBUTES, DAILY_MISSIONS } from '../config/gameRules.js'

const dailyStatSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    questsCompleted: { type: Number, default: 0, min: 0 },
    xpEarned: { type: Number, default: 0, min: 0 },
    attributesTrained: { type: [String], enum: ATTRIBUTES, default: [] },
    claimedMissions: {
      type: [String],
      enum: DAILY_MISSIONS.map(({ id }) => id),
      default: [],
    },
    processedQuestIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Quest' }],
      default: [],
      select: false,
    },
  },
  { timestamps: true },
)

dailyStatSchema.index({ user: 1, date: 1 }, { unique: true })

const DailyStat = mongoose.model('DailyStat', dailyStatSchema)

export default DailyStat
