'use client'

import { useLayoutEffect } from 'react'
import { usePathname } from 'next/navigation'
import { create } from 'zustand'
import type { ArticleTheme } from '@/components/article/theme'

type SiteHeaderTheme = ArticleTheme | 'transparent'

// The header is outside the article tree. Bind its theme to the current route
// so navigating away cannot leave the site's header in photography mode.
const useThemeStore = create<{
  pathname: string | null
  theme: SiteHeaderTheme
}>(() => ({ pathname: null, theme: 'normal' }))

export function useSiteArticleTheme(): SiteHeaderTheme {
  const pathname = usePathname()
  return useThemeStore((state) =>
    state.pathname === pathname ? state.theme : 'normal'
  )
}

export function SiteArticleTheme({ theme }: { theme: SiteHeaderTheme }) {
  const pathname = usePathname()
  useLayoutEffect(() => {
    useThemeStore.setState({ pathname, theme })
    return () => {
      useThemeStore.setState({ pathname: null, theme: 'normal' })
    }
  }, [pathname, theme])
  return null
}
