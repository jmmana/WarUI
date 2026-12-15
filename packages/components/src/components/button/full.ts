/** WarButton with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarButton } from './war-button.js';
import * as color from './features/color.js';

provideFeatures(WarButton, { color });

export * from './war-button.js';
