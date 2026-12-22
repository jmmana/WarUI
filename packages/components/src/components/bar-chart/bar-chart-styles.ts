/** Styles of `war-bar-chart`. */
import { css } from 'lit';
import { plotStyles } from './bar-chart-styles-plot.js';
import { legendStyles } from './bar-chart-styles-legend.js';
import { toolbarStyles } from './bar-chart-styles-toolbar.js';
import { menuStyles } from './bar-chart-styles-menu.js';

export const barChartStyles = css`
  ${plotStyles}${legendStyles}${toolbarStyles}${menuStyles}
`;
