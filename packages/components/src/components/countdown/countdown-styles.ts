import { css } from 'lit';
import { countdownLayoutStyles } from './countdown-layout-styles.js';
import { countdownStateStyles } from './countdown-state-styles.js';

/** Styles of the countdown: layout, segments, progress and states. */
export const countdownStyles = css`${countdownLayoutStyles}${countdownStateStyles}`;
