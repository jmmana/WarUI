import { css } from 'lit';
import { SIDEBAR_LAYOUT_STYLES } from './sidebar-styles-layout.js';
import { SIDEBAR_STATES_STYLES } from './sidebar-styles-states.js';
import { SIDEBAR_RESPONSIVE_STYLES } from './sidebar-styles-responsive.js';

export const sidebarStyles = css`${SIDEBAR_LAYOUT_STYLES}${SIDEBAR_STATES_STYLES}${SIDEBAR_RESPONSIVE_STYLES}`;
