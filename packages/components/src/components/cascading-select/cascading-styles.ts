import { css } from 'lit';
import { forcedColors, reducedMotion } from '../../base/styles.js';
import { CASCADING_SELECT_LAYOUT_STYLES } from './cascading-select-styles-layout.js';
import { CASCADING_SELECT_STATES_STYLES } from './cascading-select-styles-states.js';

export const cascadingStyles = [
  css`${CASCADING_SELECT_LAYOUT_STYLES}${CASCADING_SELECT_STATES_STYLES}`,
  reducedMotion,
  forcedColors,
];
