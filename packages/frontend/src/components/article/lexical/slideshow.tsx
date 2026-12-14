'use client'

import { useRef, useState } from 'react'

const controlClass =
  'size-11 shrink-0 cursor-pointer text-[var(--article-control)] hover:text-[var(--article-control-hover)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--article-gold)] disabled:cursor-default disabled:opacity-40'

export function ArticleSlideshow({
  slides,
}: {
  slides: { url: string; caption?: string }[]
}) {
  const [index, setIndex] = useState(0)
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const current = slides.length ? index % slides.length : 0
  const slide = slides[current]
  if (!slide) return null
  const move = (offset: number) =>
    setIndex((value) => (value + offset + slides.length) % slides.length)
  const previous = slides[(current + slides.length - 1) % slides.length]
  const next = slides[(current + 1) % slides.length]

  return (
    <figure
      className="article-slideshow font-default tracking-normal"
      aria-label="圖片輪播"
      aria-roledescription="carousel"
    >
      <section
        aria-label={`第 ${current + 1} 張，共 ${slides.length} 張圖片；使用左右方向鍵切換`}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: Arrow-key navigation needs a focusable viewport.
        tabIndex={0}
        className="-mx-6 grid touch-pan-y grid-cols-[40px_minmax(0,1fr)_40px] gap-1 overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--article-gold)] tablet:-mx-8 desktop:mx-0"
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault()
            move(event.key === 'ArrowLeft' ? -1 : 1)
          }
        }}
        onTouchStart={(event) => {
          const touch = event.touches[0]
          touchStart.current = { x: touch.clientX, y: touch.clientY }
        }}
        onTouchCancel={() => {
          touchStart.current = null
        }}
        onTouchEnd={(event) => {
          const start = touchStart.current
          touchStart.current = null
          if (!start) return
          const touch = event.changedTouches[0]
          const dx = touch.clientX - start.x
          if (
            Math.abs(dx) > 40 &&
            Math.abs(dx) > Math.abs(touch.clientY - start.y)
          )
            move(dx > 0 ? -1 : 1)
        }}
      >
        {[previous, slide, next].map((item, position) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed previous/current/next slots
            key={position}
            aria-hidden={position !== 1 ? true : undefined}
            className={`relative min-w-0 overflow-hidden bg-[var(--article-placeholder)] ${position === 1 ? 'aspect-[3/2]' : ''}`}
          >
            {(position === 1 || slides.length > 1) && (
              // biome-ignore lint/performance/noImgElement: CMS images can originate from external hosts.
              <img
                src={item.url}
                alt={position === 1 ? item.caption || '' : ''}
                loading="lazy"
                className={`absolute inset-0 h-full! w-full object-cover ${position === 0 ? 'object-right' : position === 2 ? 'object-left' : ''}`}
              />
            )}
          </div>
        ))}
      </section>
      <figcaption className="article-slideshow-caption grid grid-cols-4 gap-x-6 tablet:grid-cols-12 desktop:grid-cols-9 desktop:gap-x-8">
        <div className="col-span-full flex min-w-0 flex-col gap-5 pt-5 tablet:col-[4/-1] desktop:col-[7/-1]">
          <div className="flex flex-wrap items-end justify-between gap-y-3">
            <span
              aria-live="polite"
              aria-atomic="true"
              className="flex items-end gap-2.5 font-bold text-[var(--article-primary)]"
            >
              <span className="sr-only">第</span>
              <span className="text-4xl leading-[1.25]">{current + 1}</span>
              <span
                aria-hidden="true"
                className="mb-1.5 h-5 border-l border-current"
              />
              <span className="sr-only">張，共</span>
              <span className="text-[22px] leading-[1.5]">{slides.length}</span>
              <span className="sr-only">張</span>
            </span>
            <div className="flex gap-4">
              <button
                type="button"
                aria-label="上一張圖片"
                disabled={slides.length < 2}
                onClick={() => move(-1)}
                className={controlClass}
              >
                <span
                  aria-hidden="true"
                  className="block size-11 bg-current mask-[url(/images/article/slideshow-previous.svg)] mask-contain mask-no-repeat"
                />
              </button>
              <button
                type="button"
                aria-label="下一張圖片"
                disabled={slides.length < 2}
                onClick={() => move(1)}
                className={controlClass}
              >
                <span
                  aria-hidden="true"
                  className="block size-11 bg-current mask-[url(/images/article/slideshow-next.svg)] mask-contain mask-no-repeat"
                />
              </button>
            </div>
          </div>
          <p
            aria-live="polite"
            className="border-b border-[var(--article-gold)] pb-4 text-sm leading-[1.5] text-[var(--article-secondary)]"
          >
            {slide.caption}
          </p>
        </div>
      </figcaption>
    </figure>
  )
}
