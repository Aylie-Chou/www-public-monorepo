'use client'

import { useContext, useSyncExternalStore } from 'react'
import clsx from 'clsx'
import {
  Bookmark,
  Icon,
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
  | 'copy'

export function ArticleToolIcon({ name }: { name: ArticleIconName }) {
  const { releaseBranch } = useContext(BaseContext)
  const isSocial = name === 'facebook' || name === 'twitter' || name === 'line'
  const icon = isSocial ? (
    <SocialMedia mediaType={name} releaseBranch={releaseBranch} />
  ) : name === 'bookmark' ? (
    <Bookmark type={Bookmark.Type.ADD} releaseBranch={releaseBranch} />
  ) : name === 'topic' ? (
    Topic(releaseBranch)
  ) : name === 'copy' ? (
    <Icon filename="copy" releaseBranch={releaseBranch} />
  ) : (
    <span
      className="block size-6 bg-[var(--article-toolbar-icon)] [mask-size:contain] [mask-position:center] [mask-repeat:no-repeat]"
      style={{ maskImage: `url(/images/article/${name}.svg)` }}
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

function getTextSize(): 100 | 110 | 120 {
  const size = document.getElementById('article')?.dataset.textSize
  return size === '110' ? 110 : size === '120' ? 120 : 100
}

function subscribeToTextSize(onChange: () => void) {
  const article = document.getElementById('article')
  const observer = new MutationObserver(onChange)
  if (article) {
    observer.observe(article, {
      attributes: true,
      attributeFilter: ['data-text-size'],
    })
  }
  return () => observer.disconnect()
}

const getServerTextSize = () => 100 as const

export function ArticleToolHoverLabel({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 left-full ml-2 hidden -translate-y-1/2 whitespace-nowrap font-default text-[10px] font-normal leading-normal [:is(button,a):hover_&]:block [:is(button,a):focus-visible_&]:block"
    >
      {children}
    </span>
  )
}

export function ArticleTextSizeButton({
  showLabel = false,
  showHoverLabel = false,
}: {
  showLabel?: boolean
  showHoverLabel?: boolean
}) {
  const size = useSyncExternalStore(
    subscribeToTextSize,
    getTextSize,
    getServerTextSize
  )
  const nextSize = size === 100 ? 110 : size === 110 ? 120 : 100
  const label = `文字大小 ${size}%，切換至 ${nextSize}%`
  function changeSize() {
    const article = document.getElementById('article')
    if (!article) return
    const current = getTextSize()
    article.dataset.textSize = String(
      current === 100 ? 110 : current === 110 ? 120 : 100
    )
  }
  return (
    <button
      type="button"
      aria-label={label}
      title={showHoverLabel ? undefined : label}
      onClick={changeSize}
    >
      <ArticleToolIcon name="text" />
      {showLabel && <span>文字大小</span>}
      {showHoverLabel && (
        <ArticleToolHoverLabel>文字大小 {size}%</ArticleToolHoverLabel>
      )}
    </button>
  )
}
