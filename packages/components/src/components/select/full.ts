/** WarSelect with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarSelect } from './war-select.js';
import * as multiple from './features/multiple.js';

provideFeatures(WarSelect, { multiple });

export * from './war-select.js';
