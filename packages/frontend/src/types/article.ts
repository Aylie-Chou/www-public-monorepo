import type { Image } from '@/types/image'

export type Tag = {
  slug: string
  name: string
  selected?: boolean
}

export type ArticleMeta = {
  title: string
  subtitle?: string
  slug: string
  isInteractiveRoute?: boolean
  category: string
  publishedDate?: string
  image?: Image
  tags?: Tag[]
}
