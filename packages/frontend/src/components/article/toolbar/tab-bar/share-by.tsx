'use client'

import { useEffect, useId, useRef, useState } from 'react'
import clsx from 'clsx'
import { ArticleToolIcon } from '@/components/article/toolbar/control-item'

const services = ['facebook', 'line', 'twitter'] as const
type Service = (typeof services)[number]
const serviceLabels = { facebook: 'Facebook', line: 'LINE', twitter: 'Twitter' }
const facebookAppId = '962589903815787'

export default function ShareBy({
  title,
  showLabel,
  hidden,
}: {
  title: string
  showLabel: boolean
  hidden: boolean
}) {
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')
  const container = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const optionsId = useId()

  useEffect(() => {
    if (hidden) {
      setOpen(false)
      setMessage('')
    }
  }, [hidden])

  useEffect(() => {
    if (!open) return
    function dismiss(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !container.current?.contains(event.target)
      )
        setOpen(false)
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus({ preventScroll: true })
      }
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [open])

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    []
  )

  function close() {
    setOpen(false)
    trigger.current?.focus({ preventScroll: true })
  }

  function shareTo(service: Service) {
    const url = encodeURIComponent(window.location.href)
    const destinations: Record<Service, string> = {
      facebook: `https://www.facebook.com/dialog/feed?display=page&app_id=${facebookAppId}&link=${url}&redirect_uri=${encodeURIComponent('https://www.facebook.com/')}`,
      line: `https://social-plugins.line.me/lineit/share?url=${url}`,
      twitter: `https://twitter.com/intent/tweet?url=${url}&text=${encodeURIComponent(`${document.title || title} #報導者`)}`,
    }
    window.open(destinations[service], '_blank', 'noopener,noreferrer')
    close()
  }

  async function copyUrl() {
    close()
    try {
      await navigator.clipboard.writeText(window.location.href)
      setMessage('已複製')
    } catch {
      setMessage('無法複製連結，請複製瀏覽器中的文章網址。')
    }
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setMessage(''), 3000)
  }

  return (
    <div ref={container} className="flex min-w-0 flex-1 justify-center">
      <button
        ref={trigger}
        type="button"
        aria-label="分享"
        aria-expanded={open}
        aria-controls={optionsId}
        className="flex w-full cursor-pointer flex-col items-center"
        onClick={() => setOpen(!open)}
      >
        <ArticleToolIcon name="share" />
        {showLabel && <span>分享</span>}
      </button>
      <fieldset
        id={optionsId}
        aria-label="分享文章"
        aria-hidden={!open}
        inert={!open}
        className={clsx(
          'absolute -top-[55px] left-1/2 z-6 flex -translate-x-1/2 gap-2 transition-opacity duration-100 motion-reduce:transition-none [&>button]:flex [&>button]:size-10 [&>button]:cursor-pointer [&>button]:items-center [&>button]:justify-center [&>button]:rounded-full [&>button]:bg-[var(--article-social-surface)] [&>button]:p-2 [&>button]:shadow-[0_0_4px_rgba(0,0,0,0.2)]',
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        )}
      >
        {services.map((service) => (
          <button
            key={service}
            type="button"
            aria-label={`分享到 ${serviceLabels[service]}`}
            onClick={() => shareTo(service)}
          >
            <ArticleToolIcon name={service} />
          </button>
        ))}
        <button type="button" aria-label="複製連結" onClick={copyUrl}>
          <ArticleToolIcon name="copy" />
        </button>
      </fieldset>
      {message && (
        <output className="absolute bottom-[calc(100%+8px)] left-1/2 z-5 max-w-[calc(100%-32px)] -translate-x-1/2 rounded bg-[var(--article-social-surface)] px-4 py-2 text-sm text-[var(--article-primary)] shadow-md">
          {message}
        </output>
      )}
    </div>
  )
}
