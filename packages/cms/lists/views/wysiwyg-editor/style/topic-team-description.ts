import styled from '@emotion/styled'
import { inlineFormattingCss } from './inline-formatting'

export const TopicTeamStyleWrapper = styled.div`
  ${inlineFormattingCss}

  .editor {
    /* twreporter style */
    font-family: "Roboto Slab", "Noto Sans TC", sans-serif;
  }

  .lexical-content-editable {
    padding: 40px 8px;
    --twreporter-lexical-color-text: rgb(128, 128, 128);
    text-align: center;
  }


  .TwreporterTheme__paragraph:not(.TwreporterTheme__wwwQuote .TwreporterTheme__paragraph):not(.TwreporterTheme__annotation .TwreporterTheme__paragraph):not(.TwreporterTheme__infobox .TwreporterTheme__paragraph),
  .TwreporterTheme__ul,
  .TwreporterTheme__ol {
    font-size: 16px;
    font-weight: 400;
    line-height: 1.8;
    letter-spacing: 0.4px;
    white-space: pre-wrap;
    padding: 0;
    margin: 0;
  }

  .TwreporterTheme__ul,
  .TwreporterTheme__ol {
    padding-inline-start: 1.5em;
  }

`
