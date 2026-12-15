/** WarSelect with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarSelect } from './war-select.js';
import * as multiple from './features/multiple.js';
import * as api from './features/api.js';

provideFeatures(WarSelect, { multiple, api });

export * from './war-select.js';
