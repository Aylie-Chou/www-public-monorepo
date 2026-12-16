import type { Tag } from './article'
import type { HeroType, Theme } from '@/enums/article'

export type ArticlePhoto = {
  name?: string
  imageFile?: { url: string }
}

export type ArticleCredit = {
  id?: string
  name: string
  role: string
  type?: 'link' | 'string'
}

export type RelatedArticle = {
  id: string
  slug: string
  title: string
  isInteractiveRoute?: boolean
  publishedDate?: string
  ogImage?: ArticlePhoto
}

export type ArticleFollowup = {
  id: string
  title: string
  publishedDate?: string | null
  content?: unknown
}

export type ArticleDetail = RelatedArticle & {
  theme?: Theme
  heroType?: HeroType
  subtitle?: string
  createdAt?: string
  updatedDate?: string
  ogTitle?: string
  ogDescription?: string
  heroImage?: ArticlePhoto
  heroCaption?: string
  heroSize?: 'small' | 'medium' | 'large' | 'full'
  heroEmbedded?: unknown
  brief?: unknown
  content?: unknown
  copyright?: 'copyrighted' | 'cc'
  authorsJSON?: ArticleCredit[]
  authors: { id: string; slug: string; name: string }[]
  tags: Tag[]
  subcategories: {
    slug: string
    name: string
    category?: { slug: string; name: string }
  }[]
  relatedTopics: { slug: string; title: string }[]
  relatedPosts: RelatedArticle[]
  postFollowups?: ArticleFollowup[]
}
