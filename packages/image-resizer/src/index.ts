import { Storage } from '@google-cloud/storage'

import { createApp } from './app.ts'
import { loadConfig } from './config.ts'
import { log } from './log.ts'
import { resizeImage } from './resize.ts'

const config = loadConfig(process.env)
const storage = new Storage()

const server = createApp((object) =>
  resizeImage(object, storage, config)
).listen(config.port, (err?: Error) => {
  if (err) throw err
  log('INFO', `Listening on port ${config.port}`)
})

// Finish the current image. If Cloud Run stops us first, Pub/Sub retries it.
process.on('SIGTERM', () => server.close(() => process.exit(0)))
