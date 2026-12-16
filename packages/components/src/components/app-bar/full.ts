/**
 * WarAppBar with every feature loaded synchronously.
 */
import { provideFeatures } from '../../base/features.js';
import { WarAppBar } from './war-app-bar.js';
import * as crumbs from './features/crumbs.js';

provideFeatures(WarAppBar, { crumbs });

export * from './war-app-bar.js';
