import { css } from 'lit';
import { scrollAreaLayoutStyles } from './scroll-area-styles-layout.js';
import { scrollAreaChromeStyles } from './scroll-area-styles-chrome.js';

/** Combined stylesheet for WarScrollArea. */
export const scrollAreaStyles = css`${scrollAreaLayoutStyles}${scrollAreaChromeStyles}`;
