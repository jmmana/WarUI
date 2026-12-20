import { css } from 'lit';
import { appBarLayoutStyles } from './app-bar-styles-layout.js';
import { appBarControlsStyles } from './app-bar-styles-controls.js';

/** Combined stylesheet for WarAppBar. */
export const appBarStyles = css`${appBarLayoutStyles}${appBarControlsStyles}`;
