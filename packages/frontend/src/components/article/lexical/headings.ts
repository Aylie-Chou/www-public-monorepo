type HeadingNode = {
  type: string
  tag?: string
  text?: string
  children?: HeadingNode[]
}

export type ArticleHeading = { id: string; title: string }

export const articleHeadingId = (path: string) => `article-heading-${path}`

function headingText(node: HeadingNode): string {
  if (node.type === 'linebreak' || node.type === 'tab') return ' '
  // Annotation explanations are not part of the visible heading label.
  if (node.type === 'annotation-content') return ''
  return node.text ?? (node.children ?? []).map(headingText).join('')
}

export function articleHeadings(
  nodes: HeadingNode[],
  parent = ''
): ArticleHeading[] {
  return nodes.flatMap((node, index) => {
    const path = parent ? `${parent}-${index}` : String(index)
    const title =
      node.type === 'heading' && node.tag === 'h2'
        ? headingText(node).replace(/\s+/g, ' ').trim()
        : ''
    const heading = title ? [{ id: articleHeadingId(path), title }] : []
    return [...heading, ...articleHeadings(node.children ?? [], path)]
  })
}
