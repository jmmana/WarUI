/**
 * Every `--war-dash-*` token the stylesheets read, without the prefix. A test
 * compares it with them, so `getTokens()` and the docs cannot drift.
 */
export const DASHBOARD_TOKEN_NAMES =
  'gap-column gap-row tile-bg tile-border tile-shadow radius-tile header-bg header-height density-scale tile-padding title-color handle-size handle-hit-size handle-color handle-color-hover placeholder-bg placeholder-outline placeholder-invalid-bg placeholder-invalid-outline focus-color focus-width focus-offset focus-style duration-reflow duration-settle easing border-width-strong padding-outer tile-border-hover header-padding-inline-start header-padding-inline-end title-font radius-header divider title-weight handle-visibility radius-handle guide-bg locked-border radius-placeholder placeholder-opacity placeholder-animation';
