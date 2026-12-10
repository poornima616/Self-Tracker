function validateRequest(schema, source = 'body') {
  return (request, _response, next) => {
    const result = schema.safeParse(request[source])

    if (!result.success) {
      const error = new Error('Request validation failed.')
      error.statusCode = 400
      error.details = result.error.issues.map(({ path, message }) => ({
        path: path.join('.'),
        message,
      }))
      return next(error)
    }

    request[source === 'body' ? 'validatedBody' : 'validatedQuery'] = result.data
    next()
  }
}

export default validateRequest
