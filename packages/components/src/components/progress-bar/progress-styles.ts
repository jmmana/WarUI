import { css } from 'lit';
import { progressTrackStyles } from './progress-styles-track.js';
import { progressEffectStyles } from './progress-styles-effects.js';

/** Combined stylesheet for WarProgressBar. */
export const progressBarStyles = css`${progressTrackStyles}${progressEffectStyles}`;
