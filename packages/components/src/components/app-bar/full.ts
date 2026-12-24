/**
 * WarAppBar with every feature loaded synchronously.
 */
import { provideFeatures } from '../../base/features.js';
import { WarAppBar } from './war-app-bar.js';
import * as crumbs from './features/crumbs.js';
import * as aids from './features/aids.js';
import * as provider from './features/provider.js';

provideFeatures(WarAppBar, { crumbs, aids, provider });

export * from './war-app-bar.js';
