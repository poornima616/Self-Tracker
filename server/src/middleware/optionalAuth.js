import User from '../models/User.js'
import { TOKEN_COOKIE, verifyToken } from '../services/tokenService.js'

async function optionalAuth(request, _response, next) {
  const token = request.cookies[TOKEN_COOKIE]
  if (!token) return next()

  try {
    const payload = verifyToken(token)
    request.user = await User.findById(payload.sub)
    next()
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      request.user = null
      return next()
    }
    next(error)
  }
}

export default optionalAuth
