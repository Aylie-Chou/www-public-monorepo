import { css } from '@emotion/react'

// Shared text formats, independent of each field's content layout.
export const inlineFormattingCss = css`
  .TwreporterTheme__textBold {
    font-weight: bold;
  }

  .TwreporterTheme__textItalic {
    font-style: italic;
  }

  .TwreporterTheme__textUnderline {
    text-decoration: underline;
    text-decoration-style: solid;
    text-decoration-color: rgba(192, 150, 98, 0.50);
    text-decoration-thickness: 30%;
    text-underline-offset: -3px;
    text-underline-position: from-font;
    text-decoration-skip-ink: none;
  }

  .TwreporterTheme__textStrikethrough {
    text-decoration: line-through;
  }

  .TwreporterTheme__textUnderlineStrikethrough {
    text-decoration: underline line-through;
  }

  .TwreporterTheme__textSubscript {
    font-size: 0.8em;
    vertical-align: sub !important;
  }

  .TwreporterTheme__textSuperscript {
    font-size: 0.8em;
    vertical-align: super;
  }

  .TwreporterTheme__textLowercase {
    text-transform: lowercase;
  }

  .TwreporterTheme__textUppercase {
    text-transform: uppercase;
  }

  .TwreporterTheme__textCapitalize {
    text-transform: capitalize;
  }
`
