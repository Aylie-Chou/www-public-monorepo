import { Fragment, type CSSProperties, type ReactNode } from 'react'
import { articleMediaUrl, safeContentUrl } from '@/components/article/lexical/data'
import { ArticleSlideshow } from '@/components/article/lexical/slideshow'
import { articleHeadingId } from '@/components/article/lexical/headings'

type Node = {
  type: string
  children?: Node[]
  text?: string
  format?: number | string
  style?: string
  tag?: string
  url?: string
  target?: string
  start?: number
  value?: number
  imageUrl?: string
  imageLayout?: string
  imageTitle?: string
  caption?: string
  layout?: string
  quoteBy?: string
  embeddedCode?: string
  slides?: { url: string; caption?: string }[]
}

export function contentNodes(value: unknown): Node[] {
  if (!value || typeof value !== 'object' || !('root' in value)) return []
  const root = value.root
  if (!root || typeof root !== 'object' || !('children' in root)) return []
  return Array.isArray(root.children) ? root.children : []
}

function textStyle(value?: string): CSSProperties {
  const result: CSSProperties = {}
  // The CMS exposes text/background colors. Do not import arbitrary layout CSS.
  for (const declaration of value?.split(';') ?? []) {
    const [property, color] = declaration.split(':').map((part) => part.trim())
    if (!color || !/^(#[\da-f]{3,8}|rgba?\([\d\s.,%]+\)|[a-z]+)$/i.test(color)) continue
    if (property === 'color') result.color = color
    if (property === 'background-color') result.backgroundColor = color
  }
  return result
}

function renderText(node: Node): ReactNode {
  const format = typeof node.format === 'number' ? node.format : 0
  let text: ReactNode = node.text ?? ''
  if (format & 1) text = <strong>{text}</strong>
  if (format & 2) text = <em>{text}</em>
  if (format & 4) text = <s>{text}</s>
  if (format & 8) text = <u>{text}</u>
  if (format & 16) text = <code>{text}</code>
  if (format & 32) text = <sub>{text}</sub>
  if (format & 64) text = <sup>{text}</sup>
  const style = textStyle(node.style)
  // Lexical reserves bit 128 for highlight; case transforms start at bit 256.
  if (format & 256) style.textTransform = 'lowercase'
  if (format & 512) style.textTransform = 'uppercase'
  if (format & 1024) style.textTransform = 'capitalize'
  return <span style={style}>{text}</span>
}

function renderNode(node: Node, path: string, headingAnchors: boolean): ReactNode {
  const children = renderNodes(node.children ?? [], headingAnchors, path)
  const align = typeof node.format === 'string' && ['left', 'right', 'center', 'justify'].includes(node.format)
    ? { textAlign: node.format as CSSProperties['textAlign'] } : undefined
  switch (node.type) {
    case 'text': return renderText(node)
    case 'linebreak': return <br />
    case 'tab': return '\t'
    // Expanded annotation panels need a block-capable paragraph container.
    case 'paragraph': return <div className="article-paragraph whitespace-pre-wrap" style={align}>{children}</div>
    case 'heading': {
      const Heading = node.tag === 'h3' ? 'h3' : node.tag === 'h4' ? 'h4' : 'h2'
      const id = headingAnchors && node.tag === 'h2' ? articleHeadingId(path) : undefined
      return <Heading id={id} tabIndex={id ? -1 : undefined} style={align}>{children}</Heading>
    }
    case 'list': return node.tag === 'ol' ? <ol start={node.start}>{children}</ol> : <ul>{children}</ul>
    case 'listitem': return <li value={node.value}>{children}</li>
    case 'link':
    case 'autolink': {
      const href = safeContentUrl(node.url)
      return href ? <a href={href} target={node.target === '_blank' ? '_blank' : undefined} rel="noopener noreferrer">{children}</a> : children
    }
    // Closed details must be inline-block: their hidden content wrapper can
    // otherwise break the line. Open details let the panel span the paragraph.
    case 'annotation': return <details className="article-annotation inline-block max-w-full open:inline [&[open]>summary>.article-annotation-icon]:rotate-180">{children}</details>
    case 'annotated-text': return (
      <summary className="inline-flex max-w-full cursor-pointer list-none items-center gap-[5px] whitespace-normal pr-[5px] align-baseline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--article-gold)] [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 [overflow-wrap:anywhere]">{node.text}</span>
        <span aria-hidden="true" className="article-annotation-icon relative size-[var(--article-annotation-icon-size,16px)] shrink-0 before:absolute before:inset-[2px] before:rounded-full before:border before:border-current before:content-[''] after:absolute after:top-[45%] after:left-1/2 after:size-[30%] after:-translate-x-1/2 after:-translate-y-1/2 after:rotate-45 after:border-r after:border-b after:border-current after:content-['']" />
      </summary>
    )
    case 'annotation-content': return <div className="article-annotation-content my-2 w-full border border-t-2 border-[var(--article-box-border)] border-t-[var(--article-gold)] bg-[var(--article-box-surface)] p-3 text-justify font-default text-base font-normal leading-[2.1] tracking-[0.006em] whitespace-normal text-[var(--article-box-text)] [--article-annotation-icon-size:14px] [&>*+*]:mt-[34px]">{children}</div>
    case 'www-quote': return <figure className={`article-quote ${node.layout === 'blockquote' ? 'blockquote' : 'default'}`}>{children}</figure>
    case 'www-quote-content': return <blockquote>{children}</blockquote>
    case 'www-quote-by': return node.quoteBy ? <figcaption className="article-quote-by">{node.quoteBy}</figcaption> : null
    case 'quote': return <blockquote>{children}</blockquote>
    case 'infobox': return <aside className="article-infobox relative my-5 flex w-full flex-col items-start gap-5 bg-[var(--article-box-surface)] px-6 py-10 font-default text-base font-normal leading-[2.1] tracking-[0.006em] whitespace-pre-wrap text-[var(--article-box-text)] tablet:px-8 before:pointer-events-none before:absolute before:top-7 before:-right-[15px] before:h-px before:w-[58px] before:origin-right before:rotate-[34.51deg] before:bg-[var(--article-gold)] before:content-[''] after:pointer-events-none after:absolute after:bottom-[22px] after:-left-[6px] after:h-px after:w-[58px] after:origin-left after:rotate-[34.51deg] after:bg-[var(--article-gold)] after:content-[''] [&>*]:w-full">{children}</aside>
    case 'horizontalrule': return <hr />
    case 'image': {
      const src = articleMediaUrl(node.imageUrl)
      return src ? <figure className={`article-image ${node.imageLayout === 'small' || node.imageLayout === 'right' ? node.imageLayout : ''}`}>
        {/* biome-ignore lint/performance/noImgElement: CMS media can originate from external hosts. */}
        <img src={src} alt={node.caption || node.imageTitle || ''} loading="lazy" />
        {node.caption && <figcaption>{node.caption}</figcaption>}
      </figure> : null
    }
    case 'slide-show': return <ArticleSlideshow slides={(node.slides ?? []).flatMap((slide) => {
      const url = articleMediaUrl(slide.url)
      return url ? [{ ...slide, url }] : []
    })} />
    case 'embedded-code': return node.embeddedCode ? <figure className={`article-embed ${node.layout === 'fullscreen' ? 'fullscreen' : ''}`}>
      <iframe title={node.caption || '嵌入內容'} srcDoc={node.embeddedCode} sandbox="allow-scripts allow-popups allow-presentation" loading="lazy" />
      {node.caption && <figcaption>{node.caption}</figcaption>}
    </figure> : null
    default: return children
  }
}

function renderNodes(nodes: Node[], headingAnchors = false, parent = ''): ReactNode {
  return nodes.map((node, index) => (
    // Serialized nodes have no stable IDs; document order is immutable here.
    // biome-ignore lint/suspicious/noArrayIndexKey: static server-rendered document
    <Fragment key={index}>{renderNode(node, parent ? `${parent}-${index}` : String(index), headingAnchors)}</Fragment>
  ))
}

export default function RichText({ value, headingAnchors = false }: { value: unknown; headingAnchors?: boolean }) {
  const nodes = contentNodes(value)
  const blocks: ReactNode[] = []
  for (let index = 0; index < nodes.length; index++) {
    const node = nodes[index]
    const path = String(index)
    if (node.type === 'image' && node.imageLayout === 'right' && nodes[index + 1]?.type === 'paragraph' && articleMediaUrl(node.imageUrl)) {
      const children = [<Fragment key={path}>{renderNode(node, path, headingAnchors)}</Fragment>]
      // Keep original node paths so heading anchors never depend on grouping.
      while (nodes[index + 1]?.type === 'paragraph') {
        index++
        children.push(<Fragment key={index}>{renderNode(nodes[index], String(index), headingAnchors)}</Fragment>)
      }
      blocks.push(
        <div key={path} className="article-image-flow col-span-full! grid max-w-none! grid-cols-subgrid gap-x-[inherit] gap-y-10 px-0! desktop:flow-root">
          {children}
        </div>
      )
    } else {
      blocks.push(<Fragment key={path}>{renderNode(node, path, headingAnchors)}</Fragment>)
    }
  }
  return blocks
}
