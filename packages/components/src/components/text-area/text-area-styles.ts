import { textAreaBaseStyles } from './text-area-styles-base.js';
import { textAreaVariantsStyles } from './text-area-styles-variants.js';
import { textAreaLayoutStyles } from './text-area-styles-layout.js';
import { textAreaToolbarStyles } from './text-area-styles-toolbar.js';
import { textAreaFindStyles } from './text-area-styles-find.js';
import { textAreaLimitsStyles } from './text-area-styles-limits.js';
import { textAreaStatesStyles } from './text-area-styles-states.js';
import { textAreaAttachmentsStyles } from './text-area-styles-attachments.js';
import { textAreaPanelsStyles } from './text-area-styles-panels.js';
import { textAreaPatternsStyles } from './text-area-styles-patterns.js';

/** Every stylesheet of the text area, in cascade order. */
export const TEXT_AREA_STYLES = [
  textAreaBaseStyles,
  textAreaVariantsStyles,
  textAreaLayoutStyles,
  textAreaToolbarStyles,
  textAreaFindStyles,
  textAreaLimitsStyles,
  textAreaStatesStyles,
  textAreaAttachmentsStyles,
  textAreaPanelsStyles,
  textAreaPatternsStyles,
];
