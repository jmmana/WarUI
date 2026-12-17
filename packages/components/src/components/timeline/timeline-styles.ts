import { css, unsafeCSS } from 'lit';
import { TIMELINE_LAYOUT_STYLES } from './timeline-styles-layout.js';
import { TIMELINE_INTERACTIONS_STYLES } from './timeline-styles-interactions.js';
import { TIMELINE_VARIANTS_STYLES } from './timeline-styles-variants.js';



export const timelineStyles = css`${TIMELINE_LAYOUT_STYLES}${TIMELINE_INTERACTIONS_STYLES}${TIMELINE_VARIANTS_STYLES}`;
