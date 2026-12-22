import { css } from 'lit';
import { virtualScrollerAccessibilityStyles } from './virtual-scroller-styles-accessibility.js';
import { virtualScrollerChromeStyles } from './virtual-scroller-styles-chrome.js';
import { virtualScrollerInteractionStyles } from './virtual-scroller-styles-interaction.js';
import { virtualScrollerLayoutStyles } from './virtual-scroller-styles-layout.js';

/** Virtual scroller styles composed from the purpose style modules. */
export const virtualScrollerStyles = css`
  ${virtualScrollerLayoutStyles}
  ${virtualScrollerChromeStyles}
  ${virtualScrollerInteractionStyles}
  ${virtualScrollerAccessibilityStyles}
`;
