import clsx from 'clsx'
import { H2 } from '@twreporter/react-typescript-components/lib/text/heading'
import type { ArticleFollowup } from '@/types/article-detail'
import type { ArticleTheme } from '@/components/article/theme'
import { articleDate } from '@/components/article/lexical/data'
import Lexical from '@/components/article/lexical/rich-text'
import {
  articleLayout,
  richTextStyles,
} from '@/components/article/layout-classes'

export const FOLLOWUPS_HEADING = {
  id: 'article-followups',
  title: '後續 / 迴響',
}

export default function Followups({
  followups,
  theme,
}: {
  followups: ArticleFollowup[]
  theme: ArticleTheme
}) {
  if (!followups.length) return null

  return (
    <section
      aria-labelledby={FOLLOWUPS_HEADING.id}
      className={clsx(
        articleLayout.followups,
        'flex flex-col gap-10 font-default text-[var(--article-primary)] [overflow-wrap:anywhere]',
        theme === 'photography'
          ? '[--followup-secondary:var(--color-gray-500)]'
          : '[--followup-secondary:var(--article-secondary)]'
      )}
    >
      <H2
        id={FOLLOWUPS_HEADING.id}
        text={FOLLOWUPS_HEADING.title}
        tabIndex={-1}
        className="scroll-mt-24"
      />
      <ol className="flex list-none flex-col gap-12">
        {followups.map((followup) => {
          const date = articleDate(followup.publishedDate ?? undefined)
            .split('/')
            .map((part) => (part ? part.padStart(2, '0') : part))
            .join('/')
          return (
            <li
              key={followup.id}
              id={`article-followup-${followup.id}`}
              className="flex scroll-mt-24 flex-col gap-5 [--followup-indent:16px] tablet:[--followup-indent:20px] desktop:[--followup-indent:24px]"
            >
              <div className="relative min-h-[21px] pl-[var(--followup-indent)] text-sm leading-normal text-[var(--followup-secondary)]">
                <span
                  aria-hidden="true"
                  className="absolute -left-1 top-[7px] size-2 rounded-full bg-[var(--article-timeline-dot)]"
                />
                {date && (
                  <time dateTime={followup.publishedDate ?? undefined}>
                    {date}
                  </time>
                )}
              </div>
              <div className="relative flex min-w-0 flex-col gap-5 pl-[var(--followup-indent)] before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-[var(--article-divider)] before:content-['']">
                <h3 className="text-lg font-bold leading-normal desktop:text-[22px]">
                  {followup.title}
                </h3>
                <div
                  className={clsx(
                    'flex min-w-0 flex-col gap-5 text-[length:var(--article-font-size,18px)] leading-[2.1] tracking-[0.006em]',
                    richTextStyles,
                    '[&_.article-image-flow]:flex [&_.article-image-flow]:flex-col [&_.article-image-flow]:gap-5',
                    '[&_.article-image]:flex [&_.article-image]:flex-col [&_.article-image]:gap-2 [&_.article-image>img]:aspect-[3/2] [&_.article-image>img]:w-full [&_.article-image>img]:object-cover [&_.article-image>img]:bg-[var(--article-placeholder)]',
                    '[&_figcaption]:font-default [&_figcaption]:text-sm [&_figcaption]:leading-normal [&_figcaption]:tracking-normal [&_figcaption]:text-[var(--followup-secondary)]',
                    '[&_:is(h2,h3,h4)]:font-bold [&_:is(h2,h3,h4)]:leading-normal [&_h2]:text-2xl [&_h3]:text-[22px] [&_h4]:text-lg',
                    '[&_blockquote]:border-l-2 [&_blockquote]:border-[var(--article-gold)] [&_blockquote]:pl-4 [&_blockquote]:text-[var(--article-quote)] [&_.article-quote-by]:mt-2 [&_hr]:border-[var(--article-divider)]'
                  )}
                >
                  <Lexical value={followup.content} />
                </div>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
