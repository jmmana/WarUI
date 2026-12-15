/** WarIconButton with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarIconButton } from './war-icon-button.js';
import * as responsive from './features/responsive.js';
import * as shortcut from './features/shortcut.js';

provideFeatures(WarIconButton, { responsive, shortcut });

export * from './war-icon-button.js';
