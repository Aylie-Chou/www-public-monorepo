import type { CSSProperties } from 'react'
import { Theme } from '@/enums/article'

export type ArticleTheme = 'normal' | 'photography'
// Custom uses the default palette until the CMS exposes theme overrides.
export const getArticleTheme = (theme?: string): ArticleTheme =>
  theme === Theme.PHOTOGRAPHY ? 'photography' : 'normal'

const normal = {
  page: '#f1f1f1',
  placeholder: '#d8d8d8',
  primary: '#404040',
  emphasis: '#000000',
  secondary: '#808080',
  brief: '#808080',
  'hero-caption': '#808080',
  tertiary: '#808080',
  meta: '#9c9c9c',
  link: '#9f7544',
  'timeline-dot': '#9f7544',
  quote: '#666666',
  'card-date': '#808080',
  gold: '#c09662',
  divider: '#cdcdcd',
  'box-surface': '#ffffff',
  'box-text': '#666666',
  'box-strong': '#262626',
  'box-highlight': '#e3be98',
  'box-border': '#f1f1f1',
  'annotation-body': '#000000',
  'annotation-quote': '#404040',
  'annotation-brief': '#404040',
  'annotation-box': '#262626',
  control: '#808080',
  'control-hover': '#404040',
  'metadata-tag-hover-text': '#808080',
  'metadata-tag-hover-border': '#808080',
  'metadata-tag-hover-background': '#ffffff',
  'toolbar-icon': '#808080',
  'tab-bar-background': '#f1f1f1',
  'tab-bar-border': '#cdcdcd',
  'tab-bar-label': '#808080',
  'aside-toolbar-hover': '#404040',
  'social-surface': '#ffffff',
  'toc-panel': '#ffffff',
  'toc-text': '#666666',
  'toc-tab-label': '#404040',
  'icon-filter': 'none',
}
const photography: typeof normal = {
  ...normal,
  page: '#08192d',
  placeholder: '#24364b',
  primary: '#cdcdcd',
  emphasis: '#ffffff',
  secondary: '#cdcdcd',
  brief: '#9c9c9c',
  'hero-caption': '#9c9c9c',
  link: '#c09662',
  'timeline-dot': '#c09662',
  quote: '#9c9c9c',
  'card-date': '#9c9c9c',
  divider: '#9c9c9c',
  'annotation-body': '#ffffff',
  'annotation-quote': '#cdcdcd',
  'annotation-brief': '#ffffff',
  control: '#bbbbbb',
  'control-hover': '#ffffff',
  'metadata-tag-hover-text': '#ffffff',
  'metadata-tag-hover-border': '#ffffff',
  'metadata-tag-hover-background': 'transparent',
  'toolbar-icon': '#f1f1f1',
  'tab-bar-background': '#052142',
  'tab-bar-border': '#143071',
  'tab-bar-label': '#e2e2e2',
  'aside-toolbar-hover': '#e3be98',
  'social-surface': '#24364b',
  'toc-panel': '#24364b',
  'toc-text': '#9c9c9c',
  'toc-tab-label': '#cdcdcd',
  'icon-filter': 'brightness(0) invert(0.945)',
}

export function getArticleThemeStyle(theme: ArticleTheme): CSSProperties {
  const colors = theme === 'photography' ? photography : normal
  const values: Record<string, string> = {}
  for (const [name, value] of Object.entries(colors))
    values[`--article-${name}`] = value
  for (const name of [
    'gold',
    'primary',
    'secondary',
    'brief',
    'tertiary',
    'box-text',
    'box-strong',
  ] as const) {
    values[`--article-underline-${name}`] =
      `color-mix(in srgb, ${colors[name]} 50%, transparent)`
  }
  return values as CSSProperties
}
