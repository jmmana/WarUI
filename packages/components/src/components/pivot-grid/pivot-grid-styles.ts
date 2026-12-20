import { forcedColors } from '../../base/styles.js';
import { pivotGridBaseStyles } from './pivot-grid-styles-base.js';
import { pivotGridWorkspaceStyles } from './pivot-grid-styles-workspace.js';
import { pivotGridStateStyles } from './pivot-grid-styles-states.js';
import { pivotGridLayoutStyles } from './pivot-grid-styles-layout.js';
import { pivotGridThemeStyles } from './pivot-grid-styles-themes.js';

/** Styles of the pivot grid, composed from its purpose files. */
export const pivotGridStyles = [
  pivotGridBaseStyles,
  pivotGridWorkspaceStyles,
  pivotGridStateStyles,
  pivotGridLayoutStyles,
  pivotGridThemeStyles,
  forcedColors,
];
