import jwt from 'jsonwebtoken'

const TOKEN_COOKIE = 'self_tracker_token'
const TOKEN_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000

function getJwtSecret() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be set to a random value of at least 32 characters.')
  }

  return process.env.JWT_SECRET
}

function createToken(userId) {
  return jwt.sign({ sub: userId.toString() }, getJwtSecret(), {
    expiresIn: '7d',
    algorithm: 'HS256',
  })
}

function verifyToken(token) {
  return jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] })
}

function getCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: TOKEN_LIFETIME_MS,
  }
}

function setAuthCookie(response, userId) {
  response.cookie(TOKEN_COOKIE, createToken(userId), getCookieOptions())
}

function clearAuthCookie(response) {
  const { maxAge: _maxAge, ...options } = getCookieOptions()
  response.clearCookie(TOKEN_COOKIE, options)
}

export {
  TOKEN_COOKIE,
  clearAuthCookie,
  createToken,
  setAuthCookie,
  verifyToken,
}
