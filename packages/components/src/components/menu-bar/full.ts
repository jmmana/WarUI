/** WarMenuBar with its menus and theming features loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarMenuBar } from './war-menu-bar.js';
import * as menus from './features/menus.js';
import * as theming from './features/theming.js';

provideFeatures(WarMenuBar, { menus, theming });

export * from './war-menu-bar.js';
