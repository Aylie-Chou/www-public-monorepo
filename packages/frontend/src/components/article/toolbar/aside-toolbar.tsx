'use client'

import clsx from 'clsx'
import Link from 'next/link'
import {
  ArticleToolIcon,
  ArticleToolHoverLabel,
  ArticleTextSizeButton,
  articleToolFocusClass,
} from '@/components/article/toolbar/control-item'

const socialServices = ['facebook', 'twitter', 'line'] as const
type SocialService = (typeof socialServices)[number]

export default function ArticleToolbar({
  title,
  topic,
}: {
  title: string
  topic?: string
}) {
  function shareTo(service: SocialService) {
    const url = encodeURIComponent(window.location.href)
    const endpoints: Record<string, string> = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      twitter: `https://x.com/intent/tweet?url=${url}&text=${encodeURIComponent(title)}`,
      line: `https://social-plugins.line.me/lineit/share?url=${url}`,
    }
    window.open(endpoints[service], '_blank', 'noopener,noreferrer')
  }
  return (
    <nav
      className={clsx(
        articleToolFocusClass,
        'article-tools hidden flex-col items-start gap-4 desktop:flex [&_:is(button,a)]:relative [&_:is(button,a)]:flex [&_:is(button,a)]:size-[30px] [&_:is(button,a)]:items-center [&_:is(button,a)]:justify-center [&_:is(button,a)]:cursor-pointer',
        '[&_:is(button,a):hover]:text-[var(--article-aside-toolbar-hover)] [&_:is(button,a):focus-visible]:text-[var(--article-aside-toolbar-hover)] [&_:is(button,a):hover]:[--article-toolbar-icon:var(--article-aside-toolbar-hover)] [&_:is(button,a):focus-visible]:[--article-toolbar-icon:var(--article-aside-toolbar-hover)]'
      )}
      aria-label="文章工具"
    >
      {topic && (
        <Link href={topic} aria-label="回到專題">
          <ArticleToolIcon name="topic" />
          <ArticleToolHoverLabel>回到專題</ArticleToolHoverLabel>
        </Link>
      )}
      {/* Matches the tab bar until member bookmark integration is available. */}
      <button
        type="button"
        aria-label="收藏"
        disabled
        className="disabled:cursor-default!"
      >
        <ArticleToolIcon name="bookmark" />
        <ArticleToolHoverLabel>收藏</ArticleToolHoverLabel>
      </button>
      <ArticleTextSizeButton showHoverLabel />
      <button
        type="button"
        aria-label="列印文章"
        onClick={() => window.print()}
      >
        <ArticleToolIcon name="printer" />
        <ArticleToolHoverLabel>列印文章</ArticleToolHoverLabel>
      </button>
      {socialServices.map((service) => (
        <button
          className="rounded-full bg-[var(--article-social-surface)]"
          type="button"
          key={service}
          aria-label={`分享到 ${service === 'twitter' ? 'X' : service}`}
          onClick={() => shareTo(service)}
        >
          <ArticleToolIcon name={service} />
        </button>
      ))}
    </nav>
  )
}
