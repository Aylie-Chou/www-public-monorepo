import { timingSafeEqual } from 'node:crypto'
import { revalidatePath, revalidateTag } from 'next/cache'
import { type NextRequest, NextResponse } from 'next/server'
import { articleCacheTag, CONTENT_LIST_CACHE_TAG } from '@/constants/cache'
import { INTERNAL_ROUTES } from '@/constants/routes'
import logger from '@/utils/logger'
import {
  parseRevalidateSlugs,
  REVALIDATE_PAYLOAD_SHAPE,
} from '@/utils/revalidate-payload'

const SECRET = process.env.REVALIDATE_SECRET

function isAuthorized(request: NextRequest, secret: string): boolean {
  const provided = Buffer.from(request.headers.get('x-revalidate-secret') ?? '')
  const expected = Buffer.from(secret)
  // timingSafeEqual throws on a length mismatch, so check that first: the
  // length of the secret is not what needs protecting, its contents are.
  return (
    provided.length === expected.length && timingSafeEqual(provided, expected)
  )
}

/**
 * Purges one or more published articles, so an editor does not wait out the
 * two-hour revalidate window. Called by the CMS `Post` afterOperation hook.
 */
export async function POST(request: NextRequest) {
  if (!SECRET) {
    logger.error('REVALIDATE_SECRET is unset; refusing to revalidate')
    return NextResponse.json({ error: 'Not configured' }, { status: 503 })
  }
  if (!isAuthorized(request, SECRET)) {
    logger.warn('rejected revalidation request with a bad secret')
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const slugs = parseRevalidateSlugs(body)
  if (!slugs) {
    return NextResponse.json(
      { error: `Expected ${REVALIDATE_PAYLOAD_SHAPE}` },
      { status: 400 }
    )
  }

  revalidateTag(CONTENT_LIST_CACHE_TAG, { expire: 0 })
  for (const slug of slugs) {
    // Webhooks must expire immediately, including when an article is unpublished.
    revalidateTag(articleCacheTag(slug), { expire: 0 })
    revalidatePath(`${INTERNAL_ROUTES.article}/${slug}`)
  }
  logger.info({ slugs }, 'revalidated articles')

  return NextResponse.json(
    { revalidated: slugs },
    { headers: { 'Cache-Control': 'no-store' } }
  )
}
