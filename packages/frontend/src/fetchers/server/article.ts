import { cacheLife, cacheTag } from 'next/cache'
import { keystoneFetch } from '@/app/api/graphql/keystone'
import {
  ARTICLE_CACHE_TAG,
  ARTICLE_REVALIDATE_SECONDS,
  articleCacheTag,
} from '@/constants/cache'
import type { ArticleDetail } from '@/types/article-detail'

type ArticleResponse = Omit<ArticleDetail, 'relatedTopics'> & {
  relatedPostsOrderJson?: { id: string }[]
  relatedTopics: (ArticleDetail['relatedTopics'][number] & { state?: string })[]
}

// Filter at the query boundary: the frontend service account can read drafts.
// Cache only the published, filtered result, never the service-account token.
export async function fetchArticle(
  slug: string
): Promise<ArticleDetail | null> {
  'use cache'
  cacheTag(ARTICLE_CACHE_TAG, articleCacheTag(slug))
  cacheLife({
    stale: 300,
    revalidate: ARTICLE_REVALIDATE_SECONDS,
    expire: 86400,
  })
  const query = `
    query Article($where: PostWhereInput!) {
      posts(where: $where, take: 1) {
        id slug title subtitle theme heroType isInteractiveRoute publishedDate updatedDate createdAt
        ogTitle ogDescription copyright heroSize heroCaption
        heroEmbedded brief content authorsJSON relatedPostsOrderJson
        heroImage { name imageFile { url } }
        ogImage { name imageFile { url } }
        postFollowups(
          where: { publishedDate: { not: { equals: null } } }
          orderBy: [{ publishedDate: asc }, { id: asc }]
        ) {
          id title publishedDate content
        }
        authors { id name slug }
        tags: tagsOrdered { name slug }
        subcategories: subcategoriesOrdered {
          name slug category { name slug }
        }
        relatedTopics: relatedTopicsOrdered { title slug state }
        relatedPosts(where: { state: { equals: "published" } }) {
          id slug title isInteractiveRoute publishedDate
          ogImage { name imageFile { url } }
        }
      }
    }
  `
  const response = await keystoneFetch<{ posts: ArticleResponse[] }>(
    JSON.stringify({
      query,
      variables: {
        where: { slug: { equals: slug }, state: { equals: 'published' } },
      },
    })
  )
  if (response.errors?.length || !response.data) {
    throw new Error(
      `Failed to fetch article: ${response.errors?.map(({ message }) => message).join('; ') || 'missing data'}`
    )
  }
  const post = response.data.posts[0]
  if (!post) return null
  const { relatedPostsOrderJson, relatedTopics, ...article } = post
  const order = new Map(
    (relatedPostsOrderJson ?? []).map(({ id }, index) => [String(id), index])
  )
  article.relatedPosts.sort(
    (a, b) => (order.get(a.id) ?? Infinity) - (order.get(b.id) ?? Infinity)
  )
  return {
    ...article,
    // Null CMS fields are normalized to undefined by keystoneFetch. Keep both
    // forms of unpublished followups out of the cached/public result.
    postFollowups: (article.postFollowups ?? []).filter(
      (followup) => followup.publishedDate != null
    ),
    relatedTopics: relatedTopics
      .filter((topic) => topic.state === 'published')
      .map(({ title, slug }) => ({ title, slug })),
  }
}
