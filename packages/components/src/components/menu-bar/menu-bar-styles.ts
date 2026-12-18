import { css } from 'lit';
import { menuBarStylesLayout } from './menu-bar-styles-layout.js';
import { menuBarStylesItems } from './menu-bar-styles-items.js';
import { menuBarStylesModes } from './menu-bar-styles-modes.js';

export const menuBarStyles = css`${menuBarStylesLayout}${menuBarStylesItems}${menuBarStylesModes}`;
