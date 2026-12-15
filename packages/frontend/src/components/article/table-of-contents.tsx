'use client'

import { useEffect, useRef, useState } from 'react'
import type { ArticleHeading } from '@/components/article/lexical/headings'
import type { ArticleTheme } from '@/components/article/theme'
import clsx from 'clsx'

export default function TableOfContents({
  headings,
  theme,
}: {
  headings: ArticleHeading[]
  theme: ArticleTheme
}) {
  const [open, setOpen] = useState(false)
  const [visible, setVisible] = useState(false)
  const [current, setCurrent] = useState('')
  const nav = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const content = document.getElementById('article-content')
    const targets = headings.map(({ id }) => document.getElementById(id))
    let frame = 0
    function update() {
      frame = 0
      const bounds = content?.getBoundingClientRect()
      const inContent =
        !!bounds && bounds.top < window.innerHeight && bounds.bottom > 96
      setVisible(inContent)
      if (!inContent) setOpen(false)
      let active = ''
      for (const target of targets) {
        if (
          target &&
          target.getClientRects().length > 0 &&
          target.getBoundingClientRect().top <= 100
        )
          active = target.id
      }
      setCurrent(active)
    }
    function scheduleUpdate() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate)
    const observer = new ResizeObserver(scheduleUpdate)
    if (content) observer.observe(content)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
    }
  }, [headings])

  useEffect(() => {
    if (!open) return
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !nav.current?.contains(event.target))
        setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [open])

  return (
    <nav
      ref={nav}
      aria-label="文章索引"
      className={clsx(
        'group/toc fixed inset-y-0 left-0 z-3 h-dvh font-["Noto_Sans_TC",sans-serif] text-sm font-normal leading-[1.29] tracking-[0.084px] [&[hidden]]:hidden print:hidden',
        open ? 'max-desktop:w-[190px]' : 'max-desktop:w-0',
        'desktop:w-[30px] desktop:hover:w-[190px] desktop:focus-within:w-[190px]',
        "desktop:before:absolute desktop:before:inset-y-0 desktop:before:left-0 desktop:before:-z-1 desktop:before:w-[10px] desktop:before:bg-[var(--article-toc-panel)] desktop:before:content-[''] desktop:hover:before:w-[190px] desktop:focus-within:before:w-[190px]"
      )}
      data-open={open}
      hidden={!visible}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          setOpen(false)
          if (window.matchMedia('(max-width: 1023px)').matches)
            toggle.current?.focus()
          else if (document.activeElement instanceof HTMLElement)
            document.activeElement.blur()
        }
      }}
    >
      <div
        id="article-toc-panel"
        className={clsx(
          'h-full w-[190px] overflow-x-hidden overflow-y-auto overscroll-contain bg-[var(--article-toc-panel)]',
          open ? 'max-desktop:flex' : 'max-desktop:hidden',
          'desktop:flex desktop:w-[30px] desktop:bg-transparent desktop:[scrollbar-width:none] desktop:group-hover/toc:w-[190px] desktop:group-focus-within/toc:w-[190px]'
        )}
      >
        <ol className="my-auto flex w-[190px] shrink-0 list-none flex-col gap-[15px] py-[15px]">
          {headings.map(({ id, title }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={current === id ? 'location' : undefined}
                className="flex items-start gap-[5px] text-[var(--article-toc-text)] no-underline hover:text-[var(--article-link)] aria-[current=location]:text-[var(--article-link)] aria-[current=location]:font-bold focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--article-link)]"
                onClick={(event) => {
                  if (
                    event.button !== 0 ||
                    event.metaKey ||
                    event.ctrlKey ||
                    event.shiftKey ||
                    event.altKey
                  )
                    return
                  const target = document.getElementById(id)
                  if (!target) return
                  event.preventDefault()
                  setOpen(false)
                  setCurrent(id)
                  // Expand disclosures before measuring the scroll destination.
                  let parent = target?.parentElement
                  while (parent) {
                    if (parent instanceof HTMLDetailsElement) parent.open = true
                    parent = parent.parentElement
                  }
                  target.focus({ preventScroll: true })
                  const hash = `#${encodeURIComponent(id)}`
                  if (window.location.hash !== hash) {
                    window.history.pushState(window.history.state, '', hash)
                  }
                  target.scrollIntoView({
                    behavior: window.matchMedia(
                      '(prefers-reduced-motion: reduce)'
                    ).matches
                      ? 'instant'
                      : 'smooth',
                    block: 'start',
                  })
                }}
              >
                <span
                  className={clsx(
                    'h-[9px] shrink-0 border-b-2 border-current',
                    current === id
                      ? 'text-[var(--article-link)] w-5 desktop:w-[30px] desktop:group-hover/toc:w-5 desktop:group-focus-within/toc:w-5'
                      : 'w-[10px] text-[var(--article-toc-text)]'
                  )}
                  aria-hidden="true"
                />
                <span className="w-[150px] shrink-0 [overflow-wrap:anywhere] desktop:opacity-0 desktop:group-hover/toc:opacity-100 desktop:group-focus-within/toc:opacity-100">
                  {title}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </div>
      <button
        ref={toggle}
        type="button"
        className="absolute top-[20%] left-full h-[126px] w-[30px] cursor-pointer text-[var(--article-toc-tab-label)] leading-[1.4] tracking-normal focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--article-link)] desktop:hidden"
        aria-label={open ? '收合文章索引' : '展開文章索引'}
        aria-expanded={open}
        aria-controls="article-toc-panel"
        onClick={() => setOpen(!open)}
      >
        {/* biome-ignore lint/performance/noImgElement: Local Figma asset at its intrinsic dimensions. */}
        <img
          src={`/images/article/toc-tab${theme === 'photography' ? '-photography' : ''}.svg`}
          alt=""
          width={29}
          height={120}
          className="absolute top-[3px] left-0"
        />
        <span className="absolute top-[43px] left-[15px] -translate-x-1/2">
          索<br />引
        </span>
      </button>
    </nav>
  )
}
