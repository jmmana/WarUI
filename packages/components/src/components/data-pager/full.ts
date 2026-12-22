/**
 * WarDataPager with every feature loaded synchronously.
 */
import { provideFeatures } from '../../base/features.js';
import { WarDataPager } from './war-data-pager.js';
import * as jumper from './features/jumper.js';
import * as variants from './features/variants.js';

provideFeatures(WarDataPager, { jumper, variants });

export * from './war-data-pager.js';
