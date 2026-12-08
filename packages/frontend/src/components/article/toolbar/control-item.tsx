'use client'

import { useContext, useState } from 'react'
import clsx from 'clsx'
import {
  Bookmark,
  SocialMedia,
  Topic,
} from '@twreporter/react-typescript-components/lib/icons'
import { BaseContext } from '@/contexts'

export const articleToolFocusClass =
  'print:hidden [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-offset-2 [&_button:focus-visible]:outline-[var(--article-link)] [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-2 [&_a:focus-visible]:outline-[var(--article-link)]'

type ArticleIconName =
  | 'facebook'
  | 'twitter'
  | 'line'
  | 'bookmark'
  | 'topic'
  | 'text'
  | 'printer'
  | 'share'
  | 'related'

export function ArticleToolIcon({ name }: { name: ArticleIconName }) {
  const { releaseBranch } = useContext(BaseContext)
  const isSocial = name === 'facebook' || name === 'twitter' || name === 'line'
  const icon = isSocial ? (
    <SocialMedia mediaType={name} releaseBranch={releaseBranch} />
  ) : name === 'bookmark' ? (
    <Bookmark type={Bookmark.Type.BASIC} releaseBranch={releaseBranch} />
  ) : name === 'topic' ? (
    Topic(releaseBranch)
  ) : (
    // No matching named icon is currently exported by the shared library.
    // biome-ignore lint/performance/noImgElement: Local SVG fallback retains its intrinsic dimensions.
    <img
      src={`/images/article/${name}.svg`}
      alt=""
      className="[filter:var(--article-icon-filter)]"
    />
  )

  return (
    <span
      aria-hidden="true"
      className={clsx(
        'flex size-6 items-center justify-center [&_svg]:bg-[var(--article-toolbar-icon)]!',
        isSocial && '[&_svg]:size-[18px]!'
      )}
    >
      {icon}
    </span>
  )
}

export function ArticleTextSizeButton({
  showLabel = false,
}: {
  showLabel?: boolean
}) {
  const [large, setLarge] = useState(false)
  function changeSize() {
    const article = document.getElementById('article')
    const next = article?.dataset.largeText !== 'true'
    if (article) article.dataset.largeText = String(next)
    setLarge(next)
  }
  return (
    <button
      type="button"
      aria-label="文字大小"
      aria-pressed={large}
      onClick={changeSize}
    >
      <ArticleToolIcon name="text" />
      {showLabel && <span>文字大小</span>}
    </button>
  )
}
