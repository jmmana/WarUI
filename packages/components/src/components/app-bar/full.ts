/**
 * WarAppBar with every feature loaded synchronously.
 */
import { provideFeatures } from '../../base/features.js';
import { WarAppBar } from './war-app-bar.js';
import * as crumbs from './features/crumbs.js';
import * as aids from './features/aids.js';

provideFeatures(WarAppBar, { crumbs, aids });

export * from './war-app-bar.js';
