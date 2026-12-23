/**
 * WarDataPager with every feature loaded synchronously.
 */
import { provideFeatures } from '../../base/features.js';
import { WarDataPager } from './war-data-pager.js';
import * as jumper from './features/jumper.js';
import * as variants from './features/variants.js';
import * as target from './features/target.js';
import * as prefetch from './features/prefetch.js';

provideFeatures(WarDataPager, {
  jumper,
  variants,
  target,
  prefetch,
});

export * from './war-data-pager.js';
