import express, { type Express } from 'express'

import { errorText, log } from './log.ts'
import type { StorageObject } from './resize.ts'

export const createApp = (
  handle: (object: StorageObject) => Promise<void>
): Express => {
  const app = express()
  app.use(express.json({ type: ['application/json', 'application/*+json'] }))

  app.post('/', async (req, res) => {
    // Eventarc sends the storage object as the body (binary mode), or inside a
    // CloudEvent envelope's `data` (structured mode)
    const object: StorageObject = req.body?.data ?? req.body ?? {}
    try {
      await handle(object)
      res.status(200).send('ack')
    } catch (err) {
      log('ERROR', 'Resize failed', {
        name: object.name,
        error: errorText(err),
      })
      res.status(500).send('Internal Server Error')
    }
  })

  return app
}
