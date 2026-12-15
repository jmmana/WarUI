/** WarButton with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarButton } from './war-button.js';
import * as color from './features/color.js';
import * as cta from './features/cta.js';
import * as dashed from './features/dashed.js';
import * as appearance from './features/appearance.js';
import * as pressed from './features/pressed.js';
import * as tooltip from './features/tooltip.js';

provideFeatures(WarButton, {
  color,
  cta,
  dashed,
  appearance,
  pressed,
  tooltip,
});

export * from './war-button.js';
