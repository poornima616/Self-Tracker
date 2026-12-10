import bcrypt from 'bcryptjs'
import User from '../models/User.js'
import { clearAuthCookie, setAuthCookie } from '../services/tokenService.js'

function toSafeUser(user) {
  return {
    id: user._id.toString(),
    username: user.username,
    email: user.email,
    totalXp: user.totalXp,
    level: user.level,
    attributes: user.attributes,
    streak: user.streak,
    unlockedAchievements: user.unlockedAchievements,
    totalQuestsCompleted: user.totalQuestsCompleted,
    createdAt: user.createdAt,
  }
}

async function register(request, response, next) {
  try {
    const { username, email, password } = request.validatedBody
    const normalizedEmail = email.toLowerCase()
    const existing = await User.findOne({
      $or: [{ email: normalizedEmail }, { username }],
    })

    if (existing) {
      const error = new Error('An account with that email or username already exists.')
      error.statusCode = 409
      return next(error)
    }

    const passwordHash = await bcrypt.hash(password, 10)
    const user = await User.create({ username, email: normalizedEmail, passwordHash })

    setAuthCookie(response, user._id)
    response.status(201).json({ user: toSafeUser(user) })
  } catch (error) {
    next(error)
  }
}

async function login(request, response, next) {
  try {
    const { email, password } = request.validatedBody
    const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash')

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      const error = new Error('Invalid email or password.')
      error.statusCode = 401
      return next(error)
    }

    setAuthCookie(response, user._id)
    response.status(200).json({ user: toSafeUser(user) })
  } catch (error) {
    next(error)
  }
}

function logout(_request, response) {
  clearAuthCookie(response)
  response.status(200).json({ message: 'Logged out successfully.' })
}

function getCurrentUser(request, response) {
  response.status(200).json({
    user: request.user ? toSafeUser(request.user) : null,
  })
}

export { getCurrentUser, login, logout, register }
