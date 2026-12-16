/** WarDropdownButton with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import '../split-button/full.js';
import { WarDropdownButton } from './war-dropdown-button.js';
import * as touch from './features/touch.js';

provideFeatures(WarDropdownButton, { touch });

export * from './war-dropdown-button.js';
