import { css } from 'lit';
import { ALERT_BASE_STYLES } from './alert-styles-base.js';
import { ALERT_CONTENT_STYLES } from './alert-styles-content.js';
import { ALERT_FEATURE_STYLES } from './alert-styles-features.js';

export const alertStyles = css`
  ${ALERT_BASE_STYLES}
  ${ALERT_CONTENT_STYLES}
`;

/** Actions, tokens, accessibility, motion, direction and print. */
export const alertFeatureStyles = css`
  ${ALERT_FEATURE_STYLES}
`;
