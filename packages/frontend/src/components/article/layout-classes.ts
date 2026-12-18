import clsx from 'clsx'

const subgrid =
  'col-span-full grid min-w-0 grid-cols-subgrid content-start gap-y-10'
const readingColumn =
  'col-span-full min-w-0 tablet:col-[2/span_10] tablet:max-w-[624px] tablet:max-desktop:w-full tablet:max-desktop:justify-self-center desktop:col-[1/span_6]'
const pageColumn =
  'col-span-full min-w-0 tablet:col-[2/span_10] tablet:max-w-[624px] tablet:max-desktop:w-full tablet:max-desktop:justify-self-center desktop:col-[4/span_6]'
export const richTextStyles = [
  // Keep list indentation on each item so it adds to the reading-column gutter.
  '[&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-[calc(16px+1.5em)] [&_ul>li::marker]:text-[0.65em]',
  '[&_strong]:font-bold [&_strong]:text-inherit',
  '[&_s]:decoration-1',
  '[&_u]:underline [&_u]:decoration-solid [&_u]:decoration-[var(--article-underline-gold)] [&_u]:decoration-[0.3em] [&_u]:underline-offset-[-0.1em] [&_u]:[text-decoration-skip-ink:none]',
  '[&_a]:underline [&_a]:decoration-solid [&_a]:decoration-[var(--article-inline-link-underline,var(--article-underline-primary))] [&_a]:decoration-[0.02em] [&_a]:underline-offset-[0.3em] [&_a]:[text-decoration-skip-ink:none] [&_a:hover]:text-[var(--article-link)] [&_a:hover]:decoration-[var(--article-link)]',
]

export const articleLayout = {
  page: 'w-full bg-[var(--article-page)] text-[var(--article-primary)] tracking-normal [--article-font-size:18px] [--article-brief-font-size:20px] data-[text-size=110]:[--article-font-size:19.8px] data-[text-size=110]:[--article-brief-font-size:22px] data-[text-size=120]:[--article-font-size:21.6px] data-[text-size=120]:[--article-brief-font-size:24px] pb-[calc(48px+env(safe-area-inset-bottom))] desktop:pb-0 print:pb-0 [&_#related-articles]:scroll-mt-20',
  // The shared grid supplies pb-[120px]; article spacing overrides that default.
  body: 'grid grid-cols-4 gap-x-6 gap-y-10 pt-14 pb-14! desktop:pb-24!',
  sidebar:
    'hidden desktop:col-[1/span_3] desktop:row-start-1 desktop:flex desktop:min-w-0 desktop:flex-col desktop:gap-20',
  sidebarGroup: 'shrink-0',
  // Six 30px controls plus five 16px gaps; the optional topic link adds 46px.
  // The growing track bounds sticky movement between the two metadata blocks.
  toolbarTrack:
    'relative min-h-[var(--article-toolbar-height)] flex-1 print:hidden',
  stickyToolbar:
    'sticky top-[max(0px,calc((100dvh-var(--article-toolbar-height))/2))]',
  content: subgrid,
  followups: clsx(readingColumn, 'pt-5 tablet:px-8'),
  reading: clsx(subgrid, 'desktop:col-[4/-1] desktop:row-start-1'),
  metadataTop: clsx(readingColumn, 'pb-5 desktop:hidden'),
  metadataBottom: clsx(readingColumn, 'py-5 desktop:hidden'),
  brief: clsx(
    readingColumn,
    'flex flex-col gap-5 font-title text-[length:var(--article-brief-font-size)] font-bold leading-[1.7] text-justify text-[var(--article-brief)] [overflow-wrap:anywhere] tablet:px-8',
    richTextStyles,
    '[--article-annotation-icon-size:18px] [&_.article-annotation-content]:bg-[var(--article-box-surface)] [&_.article-annotation-content]:text-[var(--article-box-text)] [&_.article-annotation-content]:[--article-inline-link-underline:var(--article-underline-box-text)] [&_.article-annotation-content_summary]:text-[var(--article-annotation-box)] [&_.article-annotation-content_summary]:font-normal [--article-inline-link-underline:var(--article-underline-brief)] [&_summary]:text-[var(--article-annotation-brief)] [&_summary]:no-underline'
  ),
  divider: readingColumn,
  prose: clsx(
    subgrid,
    'font-default text-[length:var(--article-font-size)] leading-[2.1] tracking-[0.006em] [overflow-wrap:anywhere]',
    '[:is(&,&>.article-image-flow)>*]:col-span-full [:is(&,&>.article-image-flow)>*]:min-w-0 tablet:[:is(&,&>.article-image-flow)>*]:col-[2/span_10] tablet:[:is(&,&>.article-image-flow)>*]:max-w-[624px] tablet:max-desktop:[:is(&,&>.article-image-flow)>*]:w-full tablet:max-desktop:[:is(&,&>.article-image-flow)>*]:justify-self-center tablet:[:is(&,&>.article-image-flow)>*]:px-8 desktop:[:is(&,&>.article-image-flow)>*]:col-[1/span_6]',
    '[:is(&,&>.article-image-flow)>:is(h2,h3,h4)]:pt-5 [:is(&,&>.article-image-flow)>:is(h2,h3,h4)]:font-bold [:is(&,&>.article-image-flow)>:is(h2,h3,h4)]:leading-[1.25]',
    '[&_h2]:text-2xl [&_h3]:text-[22px] [&_h4]:text-[22px] desktop:[&_h2]:text-[32px] desktop:[&_h3]:text-[28px]',
    '[&_h2[id]]:scroll-mt-24',
    richTextStyles,
    '[&_:is(h2,h3,h4)]:text-[var(--article-emphasis)] [&_hr]:border-[var(--article-divider)]',
    '[&_:is(blockquote,.article-quote)]:text-[var(--article-quote)]',
    // Match the CMS Post.content quote variants, including their attribution.
    '[&_.article-quote]:clear-both [&_.article-quote]:m-0 [&_.article-quote>blockquote]:m-0 [&_.article-quote-by]:font-normal [&_.article-quote-by]:not-italic [&_.article-quote-by]:tracking-normal',
    '[&_.article-quote.default]:pl-[18px] [&_.article-quote.default]:pr-0 tablet:[&_.article-quote.default]:pl-[50px] tablet:[&_.article-quote.default]:pr-8 [&_.article-quote.default>blockquote]:text-[length:var(--article-font-size)] [&_.article-quote.default>blockquote]:leading-[2.1] [&_.article-quote.default>blockquote]:tracking-[0.006em] [&_.article-quote.default>.article-quote-by]:mt-4 [&_.article-quote.default>.article-quote-by]:text-sm [&_.article-quote.default>.article-quote-by]:leading-[1.5] [&_.article-quote.default>.article-quote-by]:text-[var(--article-quote)]',
    '[&_.article-quote.blockquote]:flex [&_.article-quote.blockquote]:flex-col [&_.article-quote.blockquote]:items-center [&_.article-quote.blockquote]:px-0 [&_.article-quote.blockquote]:py-5 [&_.article-quote.blockquote]:text-center [&_.article-quote.blockquote]:before:mb-10 [&_.article-quote.blockquote]:before:block [&_.article-quote.blockquote]:before:h-20 [&_.article-quote.blockquote]:before:w-0.5 [&_.article-quote.blockquote]:before:bg-[var(--article-gold)] [&_.article-quote.blockquote]:before:content-[""]',
    '[&_.article-quote.blockquote>blockquote]:w-full [&_.article-quote.blockquote>blockquote]:text-[22px] desktop:[&_.article-quote.blockquote>blockquote]:text-[28px] [&_.article-quote.blockquote>blockquote]:leading-[1.5] [&_.article-quote.blockquote>blockquote]:tracking-normal [&_.article-quote.blockquote>blockquote]:text-[var(--article-primary)] [&_.article-quote.blockquote>.article-quote-by]:mt-5 [&_.article-quote.blockquote>.article-quote-by]:text-base [&_.article-quote.blockquote>.article-quote-by]:leading-[1.5] [&_.article-quote.blockquote>.article-quote-by]:text-[var(--article-primary)] tablet:[&_.article-quote.blockquote>.article-quote-by]:px-8',
    '[&_summary]:text-[var(--article-annotation-body)] [&_summary]:font-normal [&_summary]:no-underline [&_.article-quote_summary]:text-[var(--article-annotation-quote)] [&_.article-quote.blockquote]:[--article-annotation-icon-size:18px] [&_.article-quote.blockquote]:[--article-annotation-quote:var(--article-annotation-body)] [&_.article-infobox]:[--article-annotation-icon-size:14px]',
    '[&_:is(.article-infobox,.article-annotation-content)]:bg-[var(--article-box-surface)] [&_:is(.article-infobox,.article-annotation-content)]:text-[var(--article-box-text)] [&_.article-infobox]:border-[var(--article-box-border)]',
    '[&_:is(.article-infobox,.article-annotation-content)_:is(h2,h3,h4)]:text-[var(--article-box-strong)] [&_:is(.article-infobox,.article-annotation-content)_summary]:text-[var(--article-annotation-box)] [&_:is(.article-infobox,.article-annotation-content)]:[--article-inline-link-underline:var(--article-underline-box-text)]',
    '[&_.article-infobox_:is(h2,h3)]:m-0 [&_.article-infobox_:is(h2,h3)]:p-0 [&_.article-infobox_:is(h2,h3)]:font-bold [&_.article-infobox_:is(h2,h3)]:leading-[1.5] [&_.article-infobox_h2]:text-[22px] [&_.article-infobox_h3]:text-lg desktop:[&_.article-infobox_h2]:text-[28px] desktop:[&_.article-infobox_h3]:text-[22px]',
    '[&_.article-infobox_strong]:text-inherit [&_.article-infobox_u]:decoration-[var(--article-box-highlight)] [&_.article-infobox_:is(ul,ol)]:my-0 [&_.article-infobox_:is(ul,ol)]:ml-0 [&_.article-infobox_:is(ul,ol)]:flex [&_.article-infobox_:is(ul,ol)]:flex-col [&_.article-infobox_:is(ul,ol)]:gap-0 [&_.article-infobox_:is(ul,ol)]:pl-4 [&_.article-infobox_li]:ml-0',
    '[&_img]:block [&_img]:max-w-full [&_iframe]:block [&_iframe]:max-w-full',
    '[&_:is(.article-image,.article-slideshow,.article-embed)]:py-5',
    // Consecutive default/small images keep padding only around the group.
    '[&_.article-image:not(.right):has(+.article-image:not(.right))]:pb-0 [&_.article-image:not(.right)+.article-image:not(.right)]:pt-0',
    'tablet:[:is(&,&>.article-image-flow)>:is(.article-image,.article-slideshow,.article-embed)]:col-span-full tablet:[:is(&,&>.article-image-flow)>:is(.article-image,.article-slideshow,.article-embed)]:max-w-none tablet:[:is(&,&>.article-image-flow)>:is(.article-image,.article-slideshow,.article-embed)]:px-0',
    '[&_.article-slideshow>img]:w-full [&_:is(.article-image,.article-slideshow)>img]:h-auto',
    // The reading grid starts at page column 4 on desktop: page columns 8–12
    // therefore correspond to columns 5–9 here for right-aligned images.
    '[&_.article-image]:grid [&_.article-image]:grid-cols-4 [&_.article-image]:gap-x-6 [&_.article-image]:items-end tablet:[&_.article-image]:grid-cols-12 desktop:[&_.article-image]:grid-cols-9 desktop:[&_.article-image]:gap-x-8',
    '[&_.article-image>img]:col-span-full [&_.article-image>img]:w-[calc(100%+48px)] [&_.article-image>img]:max-w-none [&_.article-image>img]:-translate-x-6 tablet:[&_.article-image>img]:w-[calc(100%+64px)] tablet:[&_.article-image>img]:-translate-x-8 desktop:[&_.article-image>img]:w-full desktop:[&_.article-image>img]:translate-x-0',
    '[&_.article-image>figcaption]:col-[2/-1] tablet:[&_.article-image>figcaption]:col-[4/-1] desktop:[&_.article-image>figcaption]:col-[7/-1]',
    'desktop:[&_.article-image.small>img]:col-[1/7] desktop:[&_.article-image.small>img]:row-start-1 desktop:[&_.article-image.small>figcaption]:row-start-1 desktop:[&_.article-image.small>figcaption]:pt-0',
    'tablet:[:is(&,&>.article-image-flow)>.article-image.right]:col-[2/12] desktop:[:is(&,&>.article-image-flow)>.article-image.right]:col-[5/-1] desktop:[&_.article-image.right]:grid-cols-5',
    '[&_.article-image.right>img]:w-full [&_.article-image.right>img]:translate-x-0 tablet:[&_.article-image.right>figcaption]:col-span-full desktop:[&_.article-image.right>figcaption]:col-[3/-1]',
    // Captions occupy the outer three columns without delaying following text.
    'desktop:[&_.article-image]:relative desktop:[&_.article-image:not(.small):not(.right):has(+.article-paragraph)>figcaption]:absolute desktop:[&_.article-image:not(.small):not(.right):has(+.article-paragraph)>figcaption]:col-auto desktop:[&_.article-image:not(.small):not(.right):has(+.article-paragraph)>figcaption]:top-[calc(100%-20px)] desktop:[&_.article-image:not(.small):not(.right):has(+.article-paragraph)>figcaption]:right-0 desktop:[&_.article-image:not(.small):not(.right):has(+.article-paragraph)>figcaption]:w-[calc((100%-64px)/3)]',
    // A nine-column flow lets a five-column float intersect the six-column text.
    'desktop:[&>.article-image-flow>.right]:float-right desktop:[&>.article-image-flow>.right]:w-[calc((100%*5-128px)/9)] desktop:[&>.article-image-flow>.right]:ml-8 desktop:[&>.article-image-flow>.right]:pt-0 desktop:[&>.article-image-flow>.right]:pb-8',
    'desktop:[&>.article-image-flow>.article-paragraph]:w-[calc((100%*6-96px)/9)] desktop:[&>.article-image-flow>.article-paragraph]:max-w-none desktop:[&>.article-image-flow>.article-paragraph]:mb-10 desktop:[&>.article-image-flow>.article-paragraph:last-child]:mb-0',
    'desktop:[&>.article-image-flow>.right>figcaption]:absolute desktop:[&>.article-image-flow>.right>figcaption]:col-auto desktop:[&>.article-image-flow>.right>figcaption]:top-[calc(100%-32px)] desktop:[&>.article-image-flow>.right>figcaption]:right-0 desktop:[&>.article-image-flow>.right>figcaption]:w-[calc((100%*3-64px)/5)]',
    '[&_iframe]:w-full [&_iframe]:aspect-[3/2] [&_iframe]:h-auto [&_iframe]:border-0',
    '[&_figcaption:not(.article-slideshow-caption,.article-quote-by)]:py-4 [&_figcaption:not(.article-slideshow-caption,.article-quote-by)]:border-b [&_figcaption:not(.article-slideshow-caption,.article-quote-by)]:border-[var(--article-gold)] [&_figcaption:not(.article-slideshow-caption,.article-quote-by)]:text-[var(--article-secondary)] [&_figcaption:not(.article-slideshow-caption,.article-quote-by)]:text-sm [&_figcaption:not(.article-slideshow-caption,.article-quote-by)]:leading-normal [&_figcaption:not(.article-slideshow-caption,.article-quote-by)]:tracking-normal',
    'desktop:[&_.article-slideshow:has(+.article-paragraph)>.article-slideshow-caption]:h-0'
  ),
  support: pageColumn,
  copyright: clsx(pageColumn, 'scroll-mt-20'),
  endDivider: clsx(pageColumn, 'desktop:hidden'),
}
