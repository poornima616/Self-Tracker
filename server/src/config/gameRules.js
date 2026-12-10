const QUEST_REWARDS = Object.freeze({
  easy: Object.freeze({ xp: 10, attributePoints: 1 }),
  medium: Object.freeze({ xp: 25, attributePoints: 2 }),
  hard: Object.freeze({ xp: 50, attributePoints: 3 }),
  epic: Object.freeze({ xp: 100, attributePoints: 5 }),
})

const ATTRIBUTES = Object.freeze([
  'strength',
  'intelligence',
  'discipline',
  'creativity',
  'focus',
])

const DAILY_MISSIONS = Object.freeze([
  Object.freeze({ id: 'daily_warm_up', name: 'Daily Warm-Up', goal: 1, rewardXp: 15 }),
  Object.freeze({ id: 'attribute_explorer', name: 'Attribute Explorer', goal: 2, rewardXp: 20 }),
  Object.freeze({ id: 'daily_trio', name: 'Daily Trio', goal: 3, rewardXp: 30 }),
])

const ACHIEVEMENTS = Object.freeze([
  Object.freeze({ key: 'first_quest', name: 'First Step', description: 'Complete your first quest.' }),
  Object.freeze({ key: 'quests_10', name: 'Quest Veteran', description: 'Complete ten quests.' }),
  Object.freeze({ key: 'streak_3', name: 'Momentum', description: 'Reach a three-day streak.' }),
  Object.freeze({ key: 'streak_7', name: 'Unstoppable', description: 'Reach a seven-day streak.' }),
  Object.freeze({ key: 'level_5', name: 'Rising Hero', description: 'Reach level five.' }),
  Object.freeze({ key: 'xp_500', name: 'XP Collector', description: 'Earn 500 total XP.' }),
  Object.freeze({ key: 'specialist_10', name: 'Mastery', description: 'Reach ten points in an attribute.' }),
])

function calculateLevelProgress(totalXp) {
  const xpIntoLevel = totalXp % 100
  return {
    level: Math.floor(totalXp / 100) + 1,
    xpIntoLevel,
    xpForNextLevel: 100,
    xpRemaining: 100 - xpIntoLevel,
    progressPercent: xpIntoLevel,
  }
}

function getUtcDateKey(date = new Date()) {
  return date.toISOString().slice(0, 10)
}

function getPreviousUtcDateKey(dateKey) {
  const date = new Date(`${dateKey}T00:00:00.000Z`)
  date.setUTCDate(date.getUTCDate() - 1)
  return getUtcDateKey(date)
}

function getUtcDateKeyOffset(dateKey, days) {
  const date = new Date(`${dateKey}T00:00:00.000Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return getUtcDateKey(date)
}

export {
  ACHIEVEMENTS,
  ATTRIBUTES,
  DAILY_MISSIONS,
  QUEST_REWARDS,
  calculateLevelProgress,
  getPreviousUtcDateKey,
  getUtcDateKey,
  getUtcDateKeyOffset,
}
