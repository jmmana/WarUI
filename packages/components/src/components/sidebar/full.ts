/**
 * WarSidebar with every feature loaded synchronously.
 */
import { provideFeatures } from '../../base/features.js';
import { WarSidebar } from './war-sidebar.js';
import * as adjust from './features/adjust.js';
import * as tools from './features/tools.js';
import * as bar from './features/bar.js';

provideFeatures(WarSidebar, { adjust, tools, bar });

export * from './war-sidebar.js';
