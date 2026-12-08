'use client'

import clsx from 'clsx'
import {
  ArticleToolIcon,
  ArticleTextSizeButton,
  articleToolFocusClass,
} from './control-item'

const socialServices = ['facebook', 'twitter', 'line'] as const
type SocialService = (typeof socialServices)[number]

export default function ArticleToolbar({ title }: { title: string }) {
  function shareTo(service: SocialService) {
    const url = encodeURIComponent(window.location.href)
    const endpoints: Record<string, string> = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      twitter: `https://twitter.com/intent/tweet?url=${url}&text=${encodeURIComponent(title)}`,
      line: `https://social-plugins.line.me/lineit/share?url=${url}`,
    }
    window.open(endpoints[service], '_blank', 'noopener,noreferrer')
  }
  return (
    <nav
      className={clsx(
        articleToolFocusClass,
        'article-tools hidden flex-col items-start gap-4 desktop:flex [&_button]:flex [&_button]:size-[30px] [&_button]:items-center [&_button]:justify-center [&_button]:cursor-pointer'
      )}
      aria-label="文章工具"
    >
      <ArticleTextSizeButton />
      <button
        type="button"
        aria-label="列印文章"
        onClick={() => window.print()}
      >
        <ArticleToolIcon name="printer" />
      </button>
      {socialServices.map((service) => (
        <button
          className="rounded-full bg-[var(--article-social-surface)]"
          type="button"
          key={service}
          aria-label={`分享到 ${service}`}
          onClick={() => shareTo(service)}
        >
          <ArticleToolIcon name={service} />
        </button>
      ))}
    </nav>
  )
}
