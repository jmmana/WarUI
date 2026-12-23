import { css } from 'lit';
import { styles as radioGroupAppearanceStyles } from './features/appearance.js';
import { radioGroupLayoutStyles } from './radio-group-styles-layout.js';
import { radioGroupVariantStyles } from './radio-group-styles-variants.js';

/** Combined stylesheet for WarRadioGroup, variants and themes included. */
export const radioGroupStyles = css`${radioGroupLayoutStyles}${radioGroupVariantStyles}${radioGroupAppearanceStyles}`;
