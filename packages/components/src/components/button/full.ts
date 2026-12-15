/** WarButton with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarButton } from './war-button.js';
import * as color from './features/color.js';
import * as cta from './features/cta.js';
import * as dashed from './features/dashed.js';
import * as forcedColors from './features/forced-colors.js';
import * as unstyled from './features/unstyled.js';
import * as pressed from './features/pressed.js';
import * as tooltip from './features/tooltip.js';

provideFeatures(WarButton, {
  color,
  cta,
  dashed,
  forcedColors,
  unstyled,
  pressed,
  tooltip,
});

export * from './war-button.js';
