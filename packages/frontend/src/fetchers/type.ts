import type { Tag } from '@/types/article'

export type FetchBySlugParams = {
  slug: string
  skip: number
  take: number
}

export type PostMetaFromRes = {
  slug: string
  title: string
  subtitle: string
  isInteractiveRoute: boolean
  publishedDate: string
  ogImage?: {
    imageFile: {
      url: string
    }
    name?: string
  }
  tags: Tag[]
  subcategories?: {
    category: {
      name: string
    }
  }
}
