import styled from '@emotion/styled'
import { StyleWrapper } from './index'

export const PostFollowupContentStyleWrapper = styled(StyleWrapper)`
  width: 100%;

  .editor-shell {
    container: post-followup / inline-size;
  }

  && .lexical-content-editable {
    --twreporter-lexical-color-text: #404040;
    --followup-indent: 16px;
    display: flex;
    flex-direction: column;
    gap: 20px;
    width: calc(100% - 16px);
    max-width: 560px;
    margin: 24px auto;
    padding: 0 0 0 var(--followup-indent);
    border-left: 1px solid #cdcdcd;
    box-sizing: border-box;
    color: #404040;
    font-size: 18px;
    font-weight: 400;
    line-height: 2.1;
    letter-spacing: 0.108px;
    overflow-wrap: anywhere;

    > * {
      min-width: 0;
      margin: 0;
    }

    &.placeholder {
      top: 24px;
      left: 0;
      right: 0;
      margin-block: 0;
      border-color: transparent;
      color: #999;
    }
  }

  /* Match the frontend timeline inset using the editor's available width. */
  @container post-followup (min-width: 768px) {
    && .lexical-content-editable { --followup-indent: 20px; }
  }

  @container post-followup (min-width: 1024px) {
    && .lexical-content-editable { --followup-indent: 24px; }
  }

  .TwreporterTheme__paragraph:not(.TwreporterTheme__wwwQuote .TwreporterTheme__paragraph):not(.TwreporterTheme__annotation .TwreporterTheme__paragraph):not(.TwreporterTheme__infobox .TwreporterTheme__paragraph),
  .TwreporterTheme__ul,
  .TwreporterTheme__ol {
    padding: 0;
    font-size: 18px;
    font-weight: 400;
    line-height: 2.1;
    letter-spacing: 0.108px;
  }

  && .lexical-content-editable {
    .TwreporterTheme__ul, .TwreporterTheme__ol {
      padding: 0;
      li { margin-left: calc(16px + 1.5em); }
    }

    .TwreporterTheme__h2, .TwreporterTheme__h3, .TwreporterTheme__h4 {
      padding: 0;
      font-weight: 700;
      line-height: 1.5;
      letter-spacing: 0;
      color: #404040;
    }
    .TwreporterTheme__h2 { font-size: 24px; }
    .TwreporterTheme__h3 { font-size: 22px; }
    .TwreporterTheme__h4 { font-size: 18px; }

    .TwreporterTheme__link {
      color: inherit;
      border: 0;
      text-decoration: underline solid rgba(64, 64, 64, 0.5) 0.02em;
      text-underline-offset: 0.3em;
      &:hover { color: #9f7544; text-decoration-color: currentColor; }
    }

    .TwreporterTheme__image {
      display: block;
      float: none;
      width: 100%;
      padding: 0;

      figure {
        display: flex;
        flex-direction: column;
        gap: 8px;
        margin: 0;
        padding: 0;
      }

      .Image__image {
        width: 100%;
        max-width: 100%;
        height: auto;
        aspect-ratio: 3 / 2;
        object-fit: cover;
        transform: none;
      }

      .Image__caption {
        float: none;
        width: 100%;
        margin: 0;
        padding: 0;
        border: 0;
        font-size: 14px;
        line-height: 1.5;
        letter-spacing: 0;
        color: #808080;
      }
    }

    .wwwQuote__container {
      margin: 0;
      padding: 0;
      text-align: left;
      align-items: stretch;
      &::before { display: none; }

      .wwwQuote__content {
        margin: 0;
        padding-left: 16px;
        border-left: 2px solid #c09662;
        font-size: 18px;
        line-height: 2.1;
        letter-spacing: 0.108px;
        color: #666666;
      }

      .wwwQuote__quote_by {
        margin-top: 8px;
        padding: 0;
        text-align: left;
        font-size: 14px;
        line-height: 1.5;
        letter-spacing: 0;
        color: #808080;
      }
    }
  }
`
