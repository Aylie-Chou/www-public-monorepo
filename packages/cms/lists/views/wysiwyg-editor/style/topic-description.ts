import styled from '@emotion/styled'
import { StyleWrapper } from './index'

export const TopicDescriptionStyleWrapper = styled(StyleWrapper)`
  width: 100%;
  height: 100%;

  .lexical-content-editable {
    --twreporter-lexical-color-text: rgb(38, 38, 38);
    display: block;
    width: 100%;
    height: 100%;
    padding-top: 20px;
    text-align: center;
    font-size: 18px;
    max-width: 38em;
    margin: 0 auto;
  }

  .TwreporterTheme__paragraph:not(.TwreporterTheme__wwwQuote .TwreporterTheme__paragraph):not(.TwreporterTheme__annotation .TwreporterTheme__paragraph):not(.TwreporterTheme__infobox .TwreporterTheme__paragraph),
  .TwreporterTheme__ul,
  .TwreporterTheme__ol {
    /* P3 typography, with light weight for normal bio text. */
    font-size: 18px;
    font-weight: 400;
    line-height: 1.8;
    letter-spacing: 0.4px;
    white-space: pre-wrap;
    padding: 0;
    margin: 20px 0;
  }

  .TwreporterTheme__ul,
  .TwreporterTheme__ol {
    padding-inline-start: 1.5em;
  }
`
