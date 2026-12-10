import './config/env.js'
import app from './app.js'
import connectDatabase from './config/database.js'

const port = Number(process.env.PORT || 5000)

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be a valid TCP port between 1 and 65535.')
}

try {
  await connectDatabase()
  app.listen(port, () => {
    console.log(`Self Tracker API listening on http://localhost:${port}`)
  })
} catch (error) {
  console.error(`Failed to start the API: ${error.message}`)
  process.exitCode = 1
}
