/**
 * WarTabs with every feature loaded synchronously.
 */
import { provideFeatures } from '../../base/features.js';
import { WarTabs } from './war-tabs.js';
import * as brand from './features/brand.js';
import * as menu from './features/menu.js';
import * as palette from './features/palette.js';
import * as persistence from './features/persistence.js';

provideFeatures(WarTabs, { brand, menu, palette, persistence });

export * from './war-tabs.js';
