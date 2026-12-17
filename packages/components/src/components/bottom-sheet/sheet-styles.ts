import { css } from 'lit';
import { sheetSurfaceStyles } from './sheet-styles-surface.js';
import { sheetRegionsStyles } from './sheet-styles-regions.js';

/** Combined stylesheet for WarBottomSheet. */
export const bottomSheetStyles = css`${sheetSurfaceStyles}${sheetRegionsStyles}`;
