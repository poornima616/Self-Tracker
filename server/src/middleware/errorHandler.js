function errorHandler(error, _request, response, _next) {
  const reportedStatus = error.statusCode || error.status
  let statusCode = Number.isInteger(reportedStatus) ? reportedStatus : 500
  let message = error.message || 'An unexpected error occurred.'

  if (error.code === 11000) {
    statusCode = 409
    message = 'A record with the same unique value already exists.'
  } else if (error.name === 'ValidationError' || error.name === 'CastError') {
    statusCode = 400
    message = 'The supplied data is invalid.'
  }

  if (statusCode >= 500) {
    console.error(error)
  }
  if (statusCode === 500 && process.env.NODE_ENV === 'production') {
    message = 'Internal server error'
  }

  response.status(statusCode).json({
    error: message,
    ...(error.details ? { details: error.details } : {}),
  })
}

export default errorHandler
