import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { after, before, test } from 'node:test'
import mongoose from 'mongoose'
import request from 'supertest'
import app from './app.js'
import User from './models/User.js'

const email = `auth-${randomUUID()}@example.test`
const username = `hero-${randomUUID().slice(0, 8)}`
const testUri = new URL(process.env.MONGO_URI)
testUri.pathname = '/self-tracker-auth-test'

before(async () => {
  await mongoose.connect(testUri.toString())
})

after(async () => {
  await User.deleteMany({ email })
  await mongoose.disconnect()
})

test('registers a user, issues an HTTP-only cookie, and returns safe user data', async () => {
  const response = await request(app).post('/api/auth/register').send({
    username,
    email,
    password: 'TestPass123!',
    confirmPassword: 'TestPass123!',
  })

  assert.equal(response.status, 201)
  assert.equal(response.body.user.email, email)
  assert.equal(Object.hasOwn(response.body.user, 'passwordHash'), false)
  assert.match(response.headers['set-cookie'][0], /HttpOnly/i)
  assert.match(response.headers['set-cookie'][0], /SameSite=Strict/i)

  const currentUser = await request(app)
    .get('/api/auth/me')
    .set('Cookie', response.headers['set-cookie'])

  assert.equal(currentUser.status, 200)
  assert.equal(currentUser.body.user.id, response.body.user.id)
})

test('rejects duplicate registration and incorrect login credentials', async () => {
  const duplicate = await request(app).post('/api/auth/register').send({
    username: `${username}-new`,
    email,
    password: 'TestPass123!',
    confirmPassword: 'TestPass123!',
  })
  const incorrectLogin = await request(app).post('/api/auth/login').send({
    email,
    password: 'WrongPass123!',
  })

  assert.equal(duplicate.status, 409)
  assert.equal(incorrectLogin.status, 401)
})

test('signs in and clears the HTTP-only session cookie on logout', async () => {
  const login = await request(app).post('/api/auth/login').send({
    email,
    password: 'TestPass123!',
  })
  const logout = await request(app)
    .post('/api/auth/logout')
    .set('Cookie', login.headers['set-cookie'])

  assert.equal(login.status, 200)
  assert.equal(login.body.user.email, email)
  assert.equal(Object.hasOwn(login.body.user, 'passwordHash'), false)
  assert.match(logout.headers['set-cookie'][0], /Expires=.*1970/i)
  assert.equal(logout.status, 200)
})

test('returns an empty session for an anonymous current-user request', async () => {
  const response = await request(app).get('/api/auth/me')

  assert.equal(response.status, 200)
  assert.equal(response.body.user, null)
})
