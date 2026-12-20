/**
 * WarTabs with every feature loaded synchronously.
 */
import { provideFeatures } from '../../base/features.js';
import { WarTabs } from './war-tabs.js';
import * as menu from './features/menu.js';
import * as persistence from './features/persistence.js';

provideFeatures(WarTabs, { menu, persistence });

export * from './war-tabs.js';
