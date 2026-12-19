import { css } from 'lit';
import { WINDOW_CHROME_STYLES } from './window-styles-chrome.js';
import { WINDOW_STATES_STYLES } from './window-styles-states.js';

export const windowStyles = css`${WINDOW_CHROME_STYLES}${WINDOW_STATES_STYLES}`;
