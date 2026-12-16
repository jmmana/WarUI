/** WarSpinner with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarSpinner } from './war-spinner.js';
import * as drawings from './features/drawings.js';

provideFeatures(WarSpinner, { drawings });

export * from './war-spinner.js';
