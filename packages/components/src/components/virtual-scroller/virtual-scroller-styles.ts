import { css } from 'lit';
import { virtualScrollerViewportStyles } from './virtual-scroller-styles-viewport.js';
import { virtualScrollerOverlayStyles } from './virtual-scroller-styles-overlays.js';
import { virtualScrollerStickyRailStyles } from './virtual-scroller-styles-sticky-rail.js';
import { virtualScrollerSelectionStyles } from './virtual-scroller-styles-selection.js';
import { virtualScrollerStatusStyles } from './virtual-scroller-styles-status.js';
import { virtualScrollerVariantStyles } from './virtual-scroller-styles-variants.js';

export const virtualScrollerStyles = css`
  ${virtualScrollerViewportStyles}
  ${virtualScrollerOverlayStyles}
  ${virtualScrollerStickyRailStyles}
  ${virtualScrollerSelectionStyles}
  ${virtualScrollerStatusStyles}
  ${virtualScrollerVariantStyles}
`;
