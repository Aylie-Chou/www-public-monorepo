'use client'

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import clsx from 'clsx'
import {
  ArticleToolIcon,
  ArticleTextSizeButton,
  articleToolFocusClass,
} from '@/components/article/toolbar/control-item'
import {
  getArticleThemeStyle,
  type ArticleTheme,
} from '@/components/article/theme'
import { useTabBarScroll } from '@/components/article/toolbar/tab-bar/use-tab-bar-scroll'
import ShareBy from '@/components/article/toolbar/tab-bar/share-by'

export default function TabBar({
  title,
  topic,
  hasRelatedArticles = true,
  theme,
}: {
  title: string
  topic?: string
  hasRelatedArticles?: boolean
  theme: ArticleTheme
}) {
  const [mounted, setMounted] = useState(false)
  const stage = useTabBarScroll()
  const [hasFocus, setHasFocus] = useState(false)
  const hidden = stage === 3 && !hasFocus
  const showLabels = stage === 1 || hasFocus
  useEffect(() => setMounted(true), [])

  if (!mounted) return null

  // Keep the fixed bar outside article stacking/containing blocks and above
  // the footer. Theme variables must be reapplied across the portal boundary.
  return createPortal(
    <nav
      aria-label="文章工具"
      aria-hidden={hidden}
      inert={hidden}
      data-scroll-stage={stage}
      onFocusCapture={(event) =>
        setHasFocus(event.target.matches(':focus-visible'))
      }
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setHasFocus(false)
      }}
      data-article-theme={theme}
      style={getArticleThemeStyle(theme)}
      className={clsx(
        articleToolFocusClass,
        'transition-transform duration-300 ease-in-out motion-reduce:transition-none',
        hidden ? 'translate-y-full pointer-events-none' : 'translate-y-0',
        'article-mobile-tools fixed inset-x-0 bottom-0 z-2 flex min-h-12 items-center gap-2 border-t border-[var(--article-tab-bar-border)] bg-[var(--article-tab-bar-background)] px-4 pt-1 pb-[calc(4px+env(safe-area-inset-bottom))] font-default text-[10px] leading-normal text-[var(--article-tab-bar-label)] desktop:hidden [&>button]:flex [&>button]:flex-1 [&>button]:flex-col [&>button]:items-center [&>button]:min-w-0 [&>button]:cursor-pointer [&>a]:flex [&>a]:flex-1 [&>a]:flex-col [&>a]:items-center [&>a]:min-w-0 [&>a]:cursor-pointer [&>button:disabled]:cursor-default [&>button:disabled]:opacity-50'
      )}
    >
      <ArticleTextSizeButton showLabel={showLabels} />
      <ShareBy title={title} showLabel={showLabels} hidden={hidden} />
      {/* Member bookmark integration is intentionally deferred. */}
      <button type="button" aria-label="收藏" disabled title="收藏功能尚未開放">
        <ArticleToolIcon name="bookmark" />
        {showLabels && <span>收藏</span>}
      </button>
      {hasRelatedArticles && (
        <a href="#related-articles" aria-label="相關文章">
          <ArticleToolIcon name="related" />
          {showLabels && <span>相關文章</span>}
        </a>
      )}
      {topic && (
        <Link href={topic} aria-label="前往專題">
          <ArticleToolIcon name="topic" />
          {showLabels && <span>前往專題</span>}
        </Link>
      )}
    </nav>,
    document.body
  )
}
