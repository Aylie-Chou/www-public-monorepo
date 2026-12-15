import styled from '@emotion/styled'
import { StyleWrapper } from './index'
import { mobileOnly } from './media-query'

export const AuthorBioStyleWrapper = styled(StyleWrapper)`
  width: 100%;
  height: 100%;

  .lexical-content-editable {
    --twreporter-lexical-color-text: rgb(38, 38, 38);
    display: block;
    width: 100%;
    height: 100%;
    padding: 8px;
    color: rgb(38, 38, 38);
    text-align: left;

    ${mobileOnly`
      text-align: center;
    `}
  }

  .TwreporterTheme__paragraph:not(.TwreporterTheme__wwwQuote .TwreporterTheme__paragraph):not(.TwreporterTheme__annotation .TwreporterTheme__paragraph):not(.TwreporterTheme__infobox .TwreporterTheme__paragraph),
  .TwreporterTheme__ul,
  .TwreporterTheme__ol {
    /* P3 typography, with light weight for normal bio text. */
    font-size: 16px;
    font-weight: 300;
    line-height: 150%;
    letter-spacing: normal;
    padding: 0;
  }

  .TwreporterTheme__ul,
  .TwreporterTheme__ol {
    padding-inline-start: 1.5em;
  }
`
