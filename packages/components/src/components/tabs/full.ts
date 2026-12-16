/**
 * WarTabs with every feature loaded synchronously.
 */
import { provideFeatures } from '../../base/features.js';
import { WarTabs } from './war-tabs.js';
import * as menu from './features/menu.js';

provideFeatures(WarTabs, { menu });

export * from './war-tabs.js';
