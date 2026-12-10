import User from '../models/User.js'
import { TOKEN_COOKIE, verifyToken } from '../services/tokenService.js'

async function requireAuth(request, _response, next) {
  try {
    const token = request.cookies[TOKEN_COOKIE]
    if (!token) {
      const error = new Error('Authentication required.')
      error.statusCode = 401
      return next(error)
    }

    const payload = verifyToken(token)
    const user = await User.findById(payload.sub)
    if (!user) {
      const error = new Error('Authentication required.')
      error.statusCode = 401
      return next(error)
    }

    request.user = user
    next()
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      error.statusCode = 401
      error.message = 'Authentication required.'
    }
    next(error)
  }
}

export default requireAuth
