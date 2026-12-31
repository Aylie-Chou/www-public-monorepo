export type Config = {
  port: number
  sourceBucket: string
  sourceFolder: string
  targetBucket: string
  targetFolder: string
  targetSizes: number[]
  slackLogHook?: string
}

type Env = Record<string, string | undefined>

const required = (env: Env, name: string): string => {
  const value = env[name]?.trim()
  if (!value) throw new Error(`${name} is required`)
  return value
}

// Accept 'images', 'images/' and '/images' alike
const folder = (value: string | undefined, fallback: string): string =>
  (value ?? '').replace(/^\/+|\/+$/g, '') || fallback

const sizes = (value: string): number[] => {
  const parsed = [...new Set(value.split(',').map(Number))]
  if (!parsed.every((size) => Number.isInteger(size) && size > 0)) {
    throw new Error(`TARGET_SIZES must be positive integers: ${value}`)
  }
  return parsed
}

export const loadConfig = (env: Env): Config => {
  const sourceBucket = required(env, 'SOURCE_BUCKET')
  const targetBucket = required(env, 'TARGET_BUCKET')
  // Raw images are private and resized images are public, so sharing a bucket
  // is always a mistake. It would also make outputs trigger new events.
  if (sourceBucket === targetBucket) {
    throw new Error('SOURCE_BUCKET and TARGET_BUCKET must be different')
  }

  return {
    port: Number(env.PORT) || 8080,
    sourceBucket,
    sourceFolder: folder(env.SOURCE_FOLDER, 'images'),
    targetBucket,
    targetFolder: folder(env.TARGET_FOLDER, 'resized-images'),
    targetSizes: sizes(env.TARGET_SIZES || '2000,1200,800,400'),
    slackLogHook: env.SLACK_LOG_HOOK || undefined,
  }
}
