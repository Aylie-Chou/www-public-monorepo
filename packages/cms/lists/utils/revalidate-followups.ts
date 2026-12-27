import type { BaseListTypeInfo, ListHooks } from '@keystone-6/core/types'
import { revalidateArticles } from './revalidate'

// Keystone passes the same stored item as beforeOperation.item and
// afterOperation.originalItem. Key by that object, not ID or request context:
// concurrent mutations (including bulk operations) must not share snapshots.
// Failed mutations can be garbage-collected without an afterOperation call.
const previousSlugs = new WeakMap<object, string[]>()

export const followupRevalidationHooks: ListHooks<BaseListTypeInfo> = {
  beforeOperation: async ({ item, context }) => {
    if (!item) return
    try {
      const posts = await context.sudo().query.Post.findMany({
        where: {
          state: { equals: 'published' },
          postFollowups: { some: { id: { equals: item.id } } },
        },
        query: 'slug',
      })
      previousSlugs.set(
        item,
        posts.map((post) => post.slug)
      )
    } catch (error) {
      console.error('Failed to capture followup article slugs:', error)
    }
  },
  afterOperation: async ({ originalItem, item, context }) => {
    const slugs = new Set(originalItem ? previousSlugs.get(originalItem) : [])
    if (originalItem) previousSlugs.delete(originalItem)
    if (item) {
      try {
        const posts = await context.sudo().query.Post.findMany({
          where: {
            state: { equals: 'published' },
            postFollowups: { some: { id: { equals: item.id } } },
          },
          query: 'slug',
        })
        for (const post of posts) slugs.add(post.slug)
      } catch (error) {
        console.error('Failed to read followup article slugs:', error)
      }
    }
    // Keep each request within the frontend's 100-slug payload limit.
    const affected = [...slugs]
    for (let offset = 0; offset < affected.length; offset += 100) {
      await revalidateArticles(affected.slice(offset, offset + 100))
    }
  },
}
