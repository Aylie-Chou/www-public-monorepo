/** Published articles change rarely, so serve them from cache for two hours. */
export const ARTICLE_REVALIDATE_SECONDS = 7200

/** Tag on every cached article, for purging all of them at once. */
export const ARTICLE_CACHE_TAG = 'published-article'

/**
 * Tag on one cached article, so a CMS publish hook can call
 * `revalidateTag(articleCacheTag(slug))` instead of waiting out the two hours.
 */
export const articleCacheTag = (slug: string) => `${ARTICLE_CACHE_TAG}:${slug}`

/** Cached public listings containing article metadata. */
export const CONTENT_LIST_CACHE_TAG = 'content-lists'
