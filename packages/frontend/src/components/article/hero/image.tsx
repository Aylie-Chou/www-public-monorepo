'use client'

import { useState } from 'react'
import clsx from 'clsx'
import type { ArticleDetail } from '@/types/article-detail'
import ImageWithSkeleton from '@/components/image-with-skeleton'

const imageSizes = {
  small:
    '(min-width: 1440px) 842.67px, (min-width: 1024px) calc((100vw - 112px) * 2 / 3), (min-width: 768px) calc((100vw - 68.8px) * 5 / 6), 100vw',
  medium:
    '(min-width: 1440px) 1061.33px, (min-width: 1024px) calc((100vw - 102.4px) * 5 / 6), (min-width: 768px) calc(100vw - 64px), 100vw',
  large:
    '(min-width: 1440px) 1280px, (min-width: 1024px) calc(100vw - 96px), 100vw',
  full: '100vw',
}

export default function HeroImage({
  src,
  alt,
  size = 'medium',
}: {
  src: string
  alt: string
  size?: ArticleDetail['heroSize']
}) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>(
    'loading'
  )

  return (
    <div
      aria-busy={status === 'loading'}
      className={clsx(
        'relative w-full overflow-hidden bg-[var(--article-placeholder)]',
        size === 'full' ? 'h-full' : 'aspect-[3/2]'
      )}
    >
      <ImageWithSkeleton
        src={src}
        alt={alt}
        width={1600}
        height={1067}
        priority
        fetchPriority="high"
        sizes={imageSizes[size]}
        className={clsx(
          'absolute inset-0 h-full w-full object-cover',
          status !== 'loaded' && 'opacity-0'
        )}
        onLoad={() =>
          setStatus((current) => (current === 'error' ? 'error' : 'loaded'))
        }
        onError={() => setStatus('error')}
      />
      {status === 'loading' && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-[var(--article-placeholder)] motion-reduce:animate-none"
        />
      )}
      {status === 'error' && (
        <p className="absolute inset-0 flex items-center justify-center p-6 text-center font-default text-sm text-[var(--article-secondary)]">
          圖片暫時無法載入
        </p>
      )}
    </div>
  )
}
