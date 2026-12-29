import { css } from 'lit';
import { mdCoreStyles } from './md-styles-core.js';
import { mdLayoutStyles } from './md-styles-layout.js';
import { mdTokenRules } from './md-styles-md-tokens.js';
import { forcedColors, reducedMotion } from '../../base/styles.js';

export { mdThemeStyles } from './md-styles-theme.js';

export const mdStructuralStyles = css`
  :host {
    display: block;
  }
  :host([hidden]) {
    display: none;
  }
  .base {
    display: flex;
    flex-direction: column;
    min-block-size: 0;
    block-size: 100%;
  }
  .panes {
    display: flex;
    flex: 1 1 auto;
    min-block-size: 0;
    position: relative;
  }
  .panes[data-layout='stacked'] {
    flex-direction: column;
  }
  .pane {
    flex: 1 1 0;
    position: relative;
    min-inline-size: 0;
    min-block-size: 0;
    overflow: auto;
  }
  .panes[data-layout='stacked'] > .pane {
    flex-basis: auto;
  }
  /* The ratio and the order are in the first picture: the view comes later,
     and until then its text stands in as the plain pane. */
  [data-pane='source'] {
    flex-grow: var(--_source-grow, 1);
  }
  [data-pane='preview'],
  [data-pane='plain'] {
    flex-grow: var(--_preview-grow, 1);
  }
  .panes[data-preview-position='start']
    > :is([data-pane='preview'], [data-pane='plain']) {
    order: -2;
  }
  .panes[data-preview-position='start'] > .divider {
    order: -1;
  }
  .sr-only {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .stack {
    position: relative;
    display: grid;
    min-block-size: 100%;
  }
  .stack > * {
    grid-area: 1 / 1;
  }
  .hl {
    margin: 0;
    pointer-events: none;
    overflow: hidden;
  }
  textarea.source {
    resize: none;
    overflow: auto;
  }
  [hidden] {
    display: none !important;
  }
`;

/** What the first picture needs of the theme; each view brings the rest. */
const mdFirstStyles = css`${mdLayoutStyles}${mdCoreStyles}`;

export const mdStyles = [
  mdStructuralStyles,
  mdFirstStyles,
  // The `--war-md-*` tokens work with no option set, so they are here.
  mdTokenRules,
  forcedColors,
  reducedMotion,
];
