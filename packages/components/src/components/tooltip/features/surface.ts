/** Positioning engine and panel styles, needed only when a tooltip is about to open. */
import { css } from 'lit';
import { tooltipAppearanceStyles } from '../tooltip-appearance.js';
import { TOOLTIP_CORE_STYLES } from '../tooltip-base-styles.js';
import { tooltipLocaleStyles } from '../tooltip-locale.js';
import { tooltipReliabilityStyles } from '../tooltip-reliability.js';
import { tooltipSurfaceStyles } from '../tooltip-surface.js';
import { tooltipThemeStyles } from '../tooltip-theme.js';

export { TooltipPosition } from '../tooltip-position-engine.js';

// Adopted after the static sheets, so the whole order is repeated to keep the same cascade.
export const styles = css`
  ${tooltipSurfaceStyles}
  ${tooltipLocaleStyles}
  ${TOOLTIP_CORE_STYLES}
  ${tooltipAppearanceStyles}
  ${tooltipThemeStyles}
  ${tooltipReliabilityStyles}
`;
