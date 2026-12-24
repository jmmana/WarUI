/** WarSpinner with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarSpinner } from './war-spinner.js';
import * as diagnostics from './features/diagnostics.js';
import * as drawings from './features/drawings.js';
import * as placement from './features/placement.js';

provideFeatures(WarSpinner, { diagnostics, drawings, placement });

export * from './war-spinner.js';
