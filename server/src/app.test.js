import assert from 'node:assert/strict'
import test from 'node:test'
import request from 'supertest'
import app from './app.js'

test('GET /api/health returns the API status', async () => {
  const response = await request(app).get('/api/health')

  assert.equal(response.status, 200)
  assert.deepEqual(response.body, {
    status: 'ok',
    service: 'self-tracker-api',
  })
})

test('unknown routes return a JSON 404 response', async () => {
  const response = await request(app).get('/api/unknown')

  assert.equal(response.status, 404)
  assert.match(response.body.error, /Route not found/)
})
