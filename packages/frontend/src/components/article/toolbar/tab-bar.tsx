'use client'

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import clsx from 'clsx'
import {
  ArticleToolIcon,
  ArticleTextSizeButton,
  articleToolFocusClass,
} from './control-item'
import { getArticleThemeStyle, type ArticleTheme } from '../theme'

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
  const [message, setMessage] = useState('')
  useEffect(() => setMounted(true), [])

  async function share() {
    try {
      if (navigator.share)
        await navigator.share({ title, url: window.location.href })
      else {
        await navigator.clipboard.writeText(window.location.href)
        setMessage('已複製文章連結')
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError'))
        setMessage('無法分享，請複製瀏覽器中的文章網址。')
    }
  }

  if (!mounted) return null

  // Keep the fixed bar outside article stacking/containing blocks and above
  // the footer. Theme variables must be reapplied across the portal boundary.
  return createPortal(
    <nav
      aria-label="文章工具"
      data-article-theme={theme}
      style={getArticleThemeStyle(theme)}
      className={clsx(
        articleToolFocusClass,
        'article-mobile-tools fixed inset-x-0 bottom-0 z-2 flex min-h-12 items-center gap-2 border-t border-[var(--article-divider)] bg-[var(--article-page)] px-4 pt-1 pb-[calc(4px+env(safe-area-inset-bottom))] font-default text-[10px] leading-normal text-[var(--article-control)] desktop:hidden [&>button]:flex [&>button]:flex-1 [&>button]:flex-col [&>button]:items-center [&>button]:min-w-0 [&>button]:cursor-pointer [&>a]:flex [&>a]:flex-1 [&>a]:flex-col [&>a]:items-center [&>a]:min-w-0 [&>a]:cursor-pointer [&>button:disabled]:cursor-default [&>button:disabled]:opacity-50'
      )}
    >
      <ArticleTextSizeButton showLabel />
      <button type="button" onClick={share}>
        <ArticleToolIcon name="share" />
        <span>分享</span>
      </button>
      {/* Member bookmark integration is intentionally deferred. */}
      <button type="button" disabled title="收藏功能尚未開放">
        <ArticleToolIcon name="bookmark" />
        <span>收藏</span>
      </button>
      {hasRelatedArticles && (
        <a href="#related-articles">
          <ArticleToolIcon name="related" />
          <span>相關文章</span>
        </a>
      )}
      {topic && (
        <Link href={topic}>
          <ArticleToolIcon name="topic" />
          <span>前往專題</span>
        </Link>
      )}
      {message && (
        <output className="absolute bottom-[calc(100%+8px)] inset-x-4 bg-gray-white p-3 text-sm text-gray-800">
          {message}
        </output>
      )}
    </nav>,
    document.body
  )
}
