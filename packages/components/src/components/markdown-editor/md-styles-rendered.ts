import { css } from 'lit';
import { mdPanelStyles } from './md-styles-panels.js';
import { mdPaneStyles } from './md-styles-panes.js';

/** Everything the preview, rich and split views add. */
export const mdRenderedStyles = css`
  .panes[data-layout='stacked'] {
    flex-direction: column;
  }
  .panes[data-layout='stacked'] > .pane {
    flex-basis: auto;
  }
  .panes[data-layout='stacked'] > .divider {
    inline-size: auto;
    block-size: 6px;
  }
  .panes[data-preview-position='start'] > .divider {
    order: -1;
  }
${mdPaneStyles}${mdPanelStyles}`;
