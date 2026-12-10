import mongoose from 'mongoose'

const attributeSchema = new mongoose.Schema(
  {
    strength: { type: Number, default: 0, min: 0 },
    intelligence: { type: Number, default: 0, min: 0 },
    discipline: { type: Number, default: 0, min: 0 },
    creativity: { type: Number, default: 0, min: 0 },
    focus: { type: Number, default: 0, min: 0 },
  },
  { _id: false },
)

const achievementSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    unlockedAt: { type: Date, required: true, default: Date.now },
  },
  { _id: false },
)

const streakSchema = new mongoose.Schema(
  {
    current: { type: Number, default: 0, min: 0 },
    longest: { type: Number, default: 0, min: 0 },
    lastActiveDate: { type: String, default: null },
  },
  { _id: false },
)

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 24,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true, select: false },
    totalXp: { type: Number, default: 0, min: 0 },
    level: { type: Number, default: 1, min: 1 },
    attributes: { type: attributeSchema, default: () => ({}) },
    streak: { type: streakSchema, default: () => ({}) },
    unlockedAchievements: { type: [achievementSchema], default: [] },
    totalQuestsCompleted: { type: Number, default: 0, min: 0 },
    rewardedQuestIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Quest' }],
      default: [],
      select: false,
    },
    dailyMissionRewardIds: { type: [String], default: [], select: false },
  },
  { timestamps: true },
)

const User = mongoose.model('User', userSchema)

export default User
