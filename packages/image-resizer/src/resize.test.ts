import assert from 'node:assert/strict'
import type { AddressInfo } from 'node:net'
import { test } from 'node:test'
import type { Storage } from '@google-cloud/storage'
import sharp from 'sharp'

import { createApp } from './app.ts'
import { loadConfig } from './config.ts'
import { resizeImage } from './resize.ts'

const config = loadConfig({
  SOURCE_BUCKET: 'raw',
  TARGET_BUCKET: 'public',
  TARGET_SIZES: '200,50',
})

type Stored = { data: Buffer; contentType: string; source?: string }

const fakeStorage = (files: Record<string, Stored>) => {
  const storage = {
    bucket: (bucket: string) => ({
      file: (name: string) => {
        const key = `${bucket}/${name}`
        return {
          getMetadata: async () => {
            const file = files[key]
            if (!file)
              throw Object.assign(new Error('Not Found'), { code: 404 })
            return [
              {
                contentType: file.contentType,
                metadata: { source: file.source },
              },
            ]
          },
          download: async () => [files[key].data],
          save: async (
            data: Buffer,
            options: {
              contentType: string
              metadata: { metadata: { source: string } }
            }
          ) => {
            files[key] = {
              data,
              contentType: options.contentType,
              source: options.metadata.metadata.source,
            }
          },
        }
      },
    }),
  }
  return storage as unknown as Storage
}

const picture = (width: number, height: number) =>
  sharp({ create: { width, height, channels: 3, background: 'red' } })

const resize = (files: Record<string, Stored>, name: string, bucket = 'raw') =>
  resizeImage({ bucket, name }, fakeStorage(files), config)

test('writes one WebP per size to the target bucket without enlarging', async () => {
  const files: Record<string, Stored> = {
    'raw/images/a.png': {
      data: await picture(100, 60).png().toBuffer(),
      contentType: 'image/png',
    },
  }
  await resize(files, 'images/a.png')

  assert.deepEqual(Object.keys(files).sort(), [
    'public/resized-images/a-200.webp',
    'public/resized-images/a-50.webp',
    'raw/images/a.png',
  ])
  const large = await sharp(
    files['public/resized-images/a-200.webp'].data
  ).metadata()
  const small = await sharp(
    files['public/resized-images/a-50.webp'].data
  ).metadata()
  assert.deepEqual([large.format, large.width], ['webp', 100])
  assert.deepEqual([small.width, small.height], [50, 30])
})

test('applies EXIF orientation', async () => {
  const files: Record<string, Stored> = {
    'raw/images/phone.jpg': {
      data: await picture(400, 200)
        .jpeg()
        .withMetadata({ orientation: 6 })
        .toBuffer(),
      contentType: 'image/jpeg',
    },
  }
  await resize(files, 'images/phone.jpg')
  const { width, height } = await sharp(
    files['public/resized-images/phone-50.webp'].data
  ).metadata()
  assert.deepEqual([width, height], [50, 100])
})

test('keeps GIF animation', async () => {
  const frames = await Promise.all(
    ['red', 'blue'].map((background) =>
      sharp({ create: { width: 100, height: 100, channels: 3, background } })
        .png()
        .toBuffer()
    )
  )
  const files: Record<string, Stored> = {
    'raw/images/move.gif': {
      data: await sharp(frames, { join: { animated: true } })
        .gif()
        .toBuffer(),
      contentType: 'image/gif',
    },
  }
  await resize(files, 'images/move.gif')
  const { pages } = await sharp(
    files['public/resized-images/move-50.webp'].data
  ).metadata()
  assert.equal(pages, 2)
})

test('does not overwrite the output of another raw image that still exists', async () => {
  const data = await picture(100, 100).png().toBuffer()
  const files: Record<string, Stored> = {
    'raw/images/a.jpg': { data, contentType: 'image/jpeg' },
    'raw/images/a.png': { data, contentType: 'image/png' },
  }
  const source = () => files['public/resized-images/a-50.webp'].source

  await resize(files, 'images/a.jpg')
  await resize(files, 'images/a.png')
  assert.equal(source(), 'images/a.jpg')

  delete files['raw/images/a.jpg']
  await resize(files, 'images/a.png')
  assert.equal(source(), 'images/a.png')
})

test('skips other buckets, other folders, missing and unsupported files', async () => {
  const files: Record<string, Stored> = {
    'raw/images/a.pdf': {
      data: Buffer.from('x'),
      contentType: 'application/pdf',
    },
  }
  await resize(files, 'images/a.pdf')
  await resize(files, 'images/missing.jpg')
  await resize(files, 'audios/a.mp3')
  await resize(files, 'images/a.jpg', 'elsewhere')
  assert.deepEqual(Object.keys(files), ['raw/images/a.pdf'])
})

test('throws on a corrupt image so that Pub/Sub retries', async () => {
  const files = {
    'raw/images/bad.jpg': {
      data: Buffer.from('not an image'),
      contentType: 'image/jpeg',
    },
  }
  await assert.rejects(resize(files, 'images/bad.jpg'))
})

test('config requires two different buckets', () => {
  assert.throws(() => loadConfig({ SOURCE_BUCKET: 'a' }), /TARGET_BUCKET/)
  assert.throws(
    () => loadConfig({ SOURCE_BUCKET: 'a', TARGET_BUCKET: 'a' }),
    /different/
  )
})

test('HTTP: accepts both event formats and returns 500 on failure', async () => {
  const seen: unknown[] = []
  const app = createApp(async (object) => {
    seen.push(object.name)
    if (object.name === 'fail') throw new Error('expected test failure')
  })
  const server = app.listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/`
  const post = async (body: unknown, type: string) =>
    (
      await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': type },
        body: JSON.stringify(body),
      })
    ).status

  try {
    assert.equal(await post({ name: 'binary' }, 'application/json'), 200)
    assert.equal(
      await post(
        { data: { name: 'structured' } },
        'application/cloudevents+json'
      ),
      200
    )
    assert.equal(await post({ name: 'fail' }, 'application/json'), 500)
    assert.deepEqual(seen, ['binary', 'structured', 'fail'])
  } finally {
    server.closeAllConnections()
    server.close()
  }
})
