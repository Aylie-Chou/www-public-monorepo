import clsx from 'clsx'
import Link from 'next/link'
import { H1 } from '@twreporter/react-typescript-components/lib/text/heading'
import { P2 } from '@twreporter/react-typescript-components/lib/text/paragraph'
import { INTERNAL_ROUTES } from '@/constants/routes'
import { HeroType, Theme } from '@/enums/article'
import type { ArticleDetail } from '@/types/article-detail'
import { articleImageUrl } from '@/components/article/lexical/data'
import Lexical, { contentNodes } from '@/components/article/lexical/rich-text'
import HeroImage from '@/components/article/hero/image'

type HeroProps = {
  article: Pick<
    ArticleDetail,
    | 'title'
    | 'subtitle'
    | 'theme'
    | 'heroType'
    | 'relatedTopics'
    | 'heroImage'
    | 'heroEmbedded'
    | 'heroCaption'
  >
  className?: string
}

export default function Hero({ article, className }: HeroProps) {
  const topic = article.relatedTopics[0]
  const image = articleImageUrl(article.heroImage)
  const isEmbedded = article.heroType === HeroType.EMBEDDED
  const hasMedia = isEmbedded
    ? contentNodes(article.heroEmbedded).length > 0
    : Boolean(image)

  const heading = (
    <div
      className={clsx(
        'col-span-4 flex min-w-0 flex-col items-start gap-4 tablet:col-span-10 tablet:col-start-2',
        isEmbedded
          ? 'w-full desktop:col-span-12 desktop:col-start-1 desktop:max-w-[654px] hd:max-w-[920px]'
          : 'max-w-[624px] tablet:max-desktop:w-full tablet:max-desktop:justify-self-center desktop:col-span-8 desktop:col-start-3 hd:col-span-6 hd:col-start-4'
      )}
    >
      {topic && (
        <Link
          href={`${INTERNAL_ROUTES.topics}/${encodeURIComponent(topic.slug)}`}
          className={clsx(
            'max-w-full border border-[var(--article-link)] p-2.5 text-[var(--article-link)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--article-link)]',
            article.theme === Theme.PHOTOGRAPHY
              ? 'hover:border-supportive-pastel hover:text-supportive-pastel'
              : 'hover:border-supportive-dark hover:text-supportive-dark'
          )}
        >
          <P2 text={topic.title} className="break-words" />
        </Link>
      )}
      <div className="flex w-full flex-col gap-3 break-words text-[var(--article-primary)]">
        {article.subtitle && (
          <p className="font-default text-[18px] font-bold leading-normal desktop:text-[22px]">
            {article.subtitle}
          </p>
        )}
        <H1 text={article.title} type={H1.Type.article} className="w-full" />
      </div>
    </div>
  )

  if (isEmbedded) {
    return (
      <header
        className={clsx(
          'flex w-full flex-col gap-12 desktop:gap-14 desktop:border-b desktop:border-[var(--article-divider)] desktop:pb-14 hd:gap-16',
          !hasMedia && 'pt-12 desktop:pt-14 hd:pt-16',
          className
        )}
      >
        {hasMedia && (
          <div className="w-full [&_.article-embed]:aspect-[375/812] [&_.article-embed]:bg-[var(--article-placeholder)] tablet:[&_.article-embed]:aspect-[3/4] desktop:[&_.article-embed]:aspect-[4/3] hd:[&_.article-embed]:aspect-[8/5] [&_.article-embed>iframe]:block [&_.article-embed>iframe]:h-full [&_.article-embed>iframe]:w-full [&_.article-embed>iframe]:border-0 [&_figcaption]:hidden">
            <Lexical value={article.heroEmbedded} />
          </div>
        )}
        <div className="mx-auto grid w-full max-w-[1440px] grid-cols-4 gap-x-6 px-6 tablet:grid-cols-12 tablet:px-8 desktop:gap-x-8 desktop:px-12 hd:px-20">
          {heading}
        </div>
      </header>
    )
  }

  return (
    <header
      className={clsx(
        'w-full desktop:border-b desktop:border-[var(--article-divider)]',
        className
      )}
    >
      <div
        className={clsx(
          'mx-auto grid w-full max-w-[1440px] grid-cols-4 items-start gap-x-6 gap-y-8 px-6 pt-12',
          'tablet:grid-cols-12 tablet:gap-y-10 tablet:px-8',
          'desktop:gap-x-8 desktop:px-12 desktop:py-14 hd:px-20 hd:pt-16'
        )}
      >
        {heading}
        {hasMedia && (
          <figure className="col-span-4 flex min-w-0 flex-col gap-4 tablet:col-span-12 desktop:col-span-10 desktop:col-start-2">
            <div className="-mx-6 tablet:mx-0">
              {image && (
                <HeroImage
                  key={image}
                  src={image}
                  alt={article.heroImage?.name || article.title}
                />
              )}
            </div>
            {article.heroCaption && (
              <figcaption className="break-words font-default text-sm leading-normal text-[var(--article-secondary)] tablet:px-4 desktop:text-base">
                {article.heroCaption}
              </figcaption>
            )}
          </figure>
        )}
      </div>
    </header>
  )
}
