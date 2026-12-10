function getHealth(_request, response) {
  response.status(200).json({
    status: 'ok',
    service: 'self-tracker-api',
  })
}

export { getHealth }
