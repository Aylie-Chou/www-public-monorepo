import styled from '@emotion/styled'
import { inlineFormattingCss } from './inline-formatting'

// Figma 912:5363 / 5460 / 5595 / 5739. Breakpoints follow the editor canvas.
export const PostBriefStyleWrapper = styled.div`
  .editor-shell { container: post-brief / inline-size; }

  && .lexical-content-editable {
    box-sizing: border-box;
    width: 100%;
    margin-inline: auto;
    padding: 48px 24px;
    font-family: 'Noto Serif TC', serif;
    font-size: 20px;
    font-weight: 700;
    line-height: 1.7;
    letter-spacing: 0;
    text-align: justify;
    overflow-wrap: anywhere;

    > * { margin: 0; }
    > * + * { margin-top: 20px; }
    .TwreporterTheme__paragraph { margin-bottom: 0; white-space: pre-wrap; }
    .TwreporterTheme__ul, .TwreporterTheme__ol {
      padding-inline: 30px 0;
      li { margin: 0; }
    }
    .Annotation__content {
      font-family: 'Roboto Slab', 'Noto Sans TC', sans-serif;
      font-size: 16px;
      font-weight: 400;
      line-height: 2.1;
      text-align: left;
    }
  }

  @container post-brief (min-width: 768px) {
    && .lexical-content-editable {
      width: min(624px, calc((100% - 40px) * 5 / 6));
      padding-inline: 32px;
    }
  }

  @container post-brief (min-width: 1024px) {
    && .lexical-content-editable { width: calc((100% - 128px) / 2); }
  }

  @container post-brief (min-width: 1440px) {
    && .lexical-content-editable { width: 624px; }
  }

  ${inlineFormattingCss}
`
