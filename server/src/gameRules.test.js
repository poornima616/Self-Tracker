import assert from 'node:assert/strict'
import test from 'node:test'
import {
  QUEST_REWARDS,
  calculateLevelProgress,
  getPreviousUtcDateKey,
} from './config/gameRules.js'
import { calculateStreak } from './services/questCompletionService.js'

test('quest reward values match the agreed game rules', () => {
  assert.deepEqual(QUEST_REWARDS, {
    easy: { xp: 10, attributePoints: 1 },
    medium: { xp: 25, attributePoints: 2 },
    hard: { xp: 50, attributePoints: 3 },
    epic: { xp: 100, attributePoints: 5 },
  })
})

test('level progress uses total XP as its source of truth', () => {
  for (const [xp, level] of [[0, 1], [99, 1], [100, 2], [150, 2], [250, 3], [400, 5]]) {
    assert.equal(calculateLevelProgress(xp).level, level)
    assert.equal(calculateLevelProgress(xp).xpIntoLevel, xp % 100)
  }
})

test('UTC date helpers cross month and year boundaries', () => {
  assert.equal(getPreviousUtcDateKey('2027-01-01'), '2026-12-31')
})

test('streaks stay stable today, grow on consecutive days, and reset after a gap', () => {
  assert.equal(calculateStreak(4, '2026-12-10', '2026-12-10'), 4)
  assert.equal(calculateStreak(4, '2026-12-10', '2026-12-11'), 5)
  assert.equal(calculateStreak(4, '2026-12-09', '2026-12-11'), 1)
  assert.equal(calculateStreak(5, '2026-12-12', '2026-12-11'), 5)
})
