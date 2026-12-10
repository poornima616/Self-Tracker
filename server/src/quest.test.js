import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { after, before, test } from 'node:test'
import mongoose from 'mongoose'
import request from 'supertest'
import app from './app.js'
import DailyStat from './models/DailyStat.js'
import Quest from './models/Quest.js'
import User from './models/User.js'
import { createToken } from './services/tokenService.js'

const testUri = new URL(process.env.MONGO_URI)
testUri.pathname = '/self-tracker-quest-test'
const userIds = []
const ownerEmail = `owner-${randomUUID()}@example.test`
const otherEmail = `other-${randomUUID()}@example.test`
let owner
let other

function authCookie(user) {
  return `self_tracker_token=${createToken(user._id)}`
}

before(async () => {
  await mongoose.connect(testUri.toString())
  owner = await User.create({
    username: `owner-${randomUUID().slice(0, 8)}`,
    email: ownerEmail,
    passwordHash: 'test-only-hash',
  })
  other = await User.create({
    username: `other-${randomUUID().slice(0, 8)}`,
    email: otherEmail,
    passwordHash: 'test-only-hash',
  })
  userIds.push(owner._id, other._id)
})

after(async () => {
  await Promise.all([
    Quest.deleteMany({ user: { $in: userIds } }),
    DailyStat.deleteMany({ user: { $in: userIds } }),
    User.deleteMany({ _id: { $in: userIds } }),
  ])
  await mongoose.disconnect()
})

test('quest rewards are server-calculated and quest ownership is enforced', async () => {
  const created = await request(app)
    .post('/api/quests')
    .set('Cookie', authCookie(owner))
    .send({
      title: 'Read a chapter',
      difficulty: 'easy',
      attribute: 'intelligence',
      xpReward: 99999,
    })
  const quest = await request(app)
    .post('/api/quests')
    .set('Cookie', authCookie(owner))
    .send({
      title: 'Read a chapter',
      description: 'Read one chapter of a book.',
      difficulty: 'easy',
      attribute: 'intelligence',
    })

  assert.equal(created.status, 400)
  assert.equal(quest.status, 201)
  assert.equal(quest.body.quest.xpReward, 10)
  assert.equal(quest.body.quest.attributePoints, 1)

  const unauthorizedRead = await request(app)
    .get(`/api/quests/${quest.body.quest._id}`)
    .set('Cookie', authCookie(other))
  assert.equal(unauthorizedRead.status, 404)
})

test('lists, updates, and deletes owned pending quests', async () => {
  const created = await request(app)
    .post('/api/quests')
    .set('Cookie', authCookie(owner))
    .send({
      title: 'Organize notes',
      difficulty: 'easy',
      attribute: 'intelligence',
    })
  const questId = created.body.quest._id

  const list = await request(app)
    .get('/api/quests')
    .query({ status: 'pending', search: 'Organize', sortBy: 'createdAt' })
    .set('Cookie', authCookie(owner))
  const updated = await request(app)
    .patch(`/api/quests/${questId}`)
    .set('Cookie', authCookie(owner))
    .send({ title: 'Organize study notes', difficulty: 'hard' })
  const deleted = await request(app)
    .delete(`/api/quests/${questId}`)
    .set('Cookie', authCookie(owner))
  const missing = await request(app)
    .get(`/api/quests/${questId}`)
    .set('Cookie', authCookie(owner))
  const unauthenticated = await request(app).get('/api/quests')

  assert.equal(list.status, 200)
  assert.ok(list.body.quests.some(({ _id }) => _id === questId))
  assert.equal(updated.status, 200)
  assert.equal(updated.body.quest.xpReward, 50)
  assert.equal(updated.body.quest.attributePoints, 3)
  assert.equal(deleted.status, 200)
  assert.equal(missing.status, 404)
  assert.equal(unauthenticated.status, 401)
})

test('quest completion applies rewards once and blocks later edits', async () => {
  const created = await request(app)
    .post('/api/quests')
    .set('Cookie', authCookie(owner))
    .send({
      title: 'Practice piano',
      difficulty: 'epic',
      attribute: 'creativity',
    })
  assert.equal(created.status, 201)

  const questId = created.body.quest._id
  const completion = await request(app)
    .post(`/api/quests/${questId}/complete`)
    .set('Cookie', authCookie(owner))
  assert.equal(completion.status, 200)
  assert.equal(completion.body.player.totalXp, 100)
  assert.equal(completion.body.player.level, 2)
  assert.equal(completion.body.player.attributes.creativity, 5)
  assert.equal(completion.body.player.totalQuestsCompleted, 1)
  assert.equal(completion.body.player.streak.current, 1)
  assert.equal(completion.body.unlockedAchievements[0].key, 'first_quest')

  const duplicate = await request(app)
    .post(`/api/quests/${questId}/complete`)
    .set('Cookie', authCookie(owner))
  const editCompleted = await request(app)
    .patch(`/api/quests/${questId}`)
    .set('Cookie', authCookie(owner))
    .send({ difficulty: 'easy' })
  const updatedUser = await User.findById(owner._id)
  const dailyStat = await DailyStat.findOne({ user: owner._id })

  assert.equal(duplicate.status, 409)
  assert.equal(editCompleted.status, 409)
  assert.equal(updatedUser.totalXp, 100)
  assert.equal(updatedUser.attributes.creativity, 5)
  assert.equal(updatedUser.streak.current, 1)
  assert.equal(dailyStat.questsCompleted, 1)
})

test('daily missions award their bonus once after activity requirements are met', async () => {
  const initialUser = await User.findById(owner._id)
  const attributes = ['strength', 'focus']

  for (const attribute of attributes) {
    const created = await request(app)
      .post('/api/quests')
      .set('Cookie', authCookie(owner))
      .send({ title: `Train ${attribute}`, difficulty: 'easy', attribute })
    assert.equal(created.status, 201)
    const completion = await request(app)
      .post(`/api/quests/${created.body.quest._id}/complete`)
      .set('Cookie', authCookie(owner))
    assert.equal(completion.status, 200)
  }

  const missionList = await request(app)
    .get('/api/daily-missions')
    .set('Cookie', authCookie(owner))
  const explorer = missionList.body.missions.find(
    ({ id }) => id === 'attribute_explorer',
  )
  assert.equal(explorer.progress, 2)
  assert.equal(explorer.completed, true)

  const claim = await request(app)
    .post('/api/daily-missions/attribute_explorer/claim')
    .set('Cookie', authCookie(owner))
  const duplicate = await request(app)
    .post('/api/daily-missions/attribute_explorer/claim')
    .set('Cookie', authCookie(owner))
  const updatedUser = await User.findById(owner._id)

  assert.equal(claim.status, 200)
  assert.equal(claim.body.player.totalXp, initialUser.totalXp + 40)
  assert.equal(duplicate.status, 409)
  assert.equal(updatedUser.totalXp, initialUser.totalXp + 40)
  assert.ok(claim.body.dailyStat.claimedMissions.includes('attribute_explorer'))
})

test('player and dashboard APIs return real MongoDB-backed progress', async () => {
  const [dashboard, profile, stats, activity, achievements] = await Promise.all([
    request(app).get('/api/stats/dashboard').set('Cookie', authCookie(owner)),
    request(app).get('/api/player/profile').set('Cookie', authCookie(owner)),
    request(app).get('/api/player/stats').set('Cookie', authCookie(owner)),
    request(app).get('/api/player/activity').set('Cookie', authCookie(owner)),
    request(app).get('/api/stats/achievements').set('Cookie', authCookie(owner)),
  ])

  assert.equal(dashboard.status, 200)
  assert.equal(dashboard.body.player.totalXp, 140)
  assert.equal(dashboard.body.weeklyXp.length, 7)
  assert.equal(dashboard.body.dailyMissions.length, 3)
  assert.equal(profile.body.player.totalXp, 140)
  assert.equal(stats.body.completedQuests, 3)
  assert.equal(activity.body.activity.length, 7)
  assert.equal(achievements.body.achievements.length, 7)
  assert.ok(achievements.body.achievements.find(({ key }) => key === 'first_quest').unlocked)
})
