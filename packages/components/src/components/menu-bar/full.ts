/** WarMenuBar with its menus feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarMenuBar } from './war-menu-bar.js';
import * as menus from './features/menus.js';

provideFeatures(WarMenuBar, { menus });

export * from './war-menu-bar.js';
