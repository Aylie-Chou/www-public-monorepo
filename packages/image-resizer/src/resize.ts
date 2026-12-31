import path from 'node:path'
import type { Bucket, Storage } from '@google-cloud/storage'
import sharp from 'sharp'

import type { Config } from './config.ts'
import { log, notifySlack } from './log.ts'

// https://cloud.google.com/storage/docs/json_api/v1/objects#resource
export type StorageObject = {
  bucket?: string
  name?: string
}

const SUPPORTED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']

const isNotFound = (err: unknown): boolean =>
  (err as { code?: unknown } | null)?.code === 404

const getMetadata = async (bucket: Bucket, name: string) => {
  try {
    const [metadata] = await bucket.file(name).getMetadata()
    return metadata
  } catch (err) {
    if (isNotFound(err)) return undefined
    throw err
  }
}

/**
 * Write one WebP per target size. Returning normally acknowledges the event;
 * throwing makes Pub/Sub deliver it again.
 */
export const resizeImage = async (
  object: StorageObject,
  storage: Storage,
  config: Config
): Promise<void> => {
  const { bucket, name } = object
  if (!bucket || !name) {
    log('WARNING', 'Skipped: event has no bucket or name', { bucket, name })
    return
  }
  if (
    bucket !== config.sourceBucket ||
    !name.startsWith(`${config.sourceFolder}/`)
  ) {
    log('INFO', 'Skipped: not in the source folder', { bucket, name })
    return
  }

  const source = storage.bucket(config.sourceBucket)
  const target = storage.bucket(config.targetBucket)

  const metadata = await getMetadata(source, name)
  if (!metadata) {
    log('WARNING', 'Skipped: file no longer exists', { name })
    return
  }
  const { contentType } = metadata
  if (!contentType || !SUPPORTED_TYPES.includes(contentType)) {
    log('WARNING', 'Skipped: unsupported file type', { name, contentType })
    return
  }

  // The CMS builds URLs as `${filename}-${size}.webp`, whatever the source type
  const outputName = (size: number) =>
    `${config.targetFolder}/${path.parse(name).name}-${size}.webp`

  // photo.jpg and photo.png share output names. Keep the first one rather than
  // showing the wrong photo, unless its raw file is gone. Two clashing files
  // processed at the same moment can still both pass this check.
  const existing = await getMetadata(target, outputName(config.targetSizes[0]))
  const owner = existing?.metadata?.source
  if (typeof owner === 'string' && owner !== name) {
    if (await getMetadata(source, owner)) {
      log('ERROR', 'Skipped: name clashes with another raw image', {
        name,
        owner,
      })
      return
    }
  }

  await notifySlack(config.slackLogHook, `Image Resizer: processing ${name}`)

  const [input] = await source.file(name).download()
  const animated = contentType === 'image/gif' || contentType === 'image/webp'
  const image = sharp(input, { animated })
  const { pages = 1 } = await image.metadata()
  // Output drops EXIF, so apply its orientation to the pixels.
  // Multi-frame images cannot be rotated and do not carry one in practice.
  if (pages === 1) image.autoOrient()

  await Promise.all(
    config.targetSizes.map(async (size) => {
      const output = await image
        .clone()
        .resize({ width: size, withoutEnlargement: true })
        .webp()
        .toBuffer()
      await target.file(outputName(size)).save(output, {
        resumable: false,
        contentType: 'image/webp',
        metadata: { metadata: { source: name } },
      })
    })
  )

  log('INFO', 'Resized', { name, sizes: config.targetSizes })
}
