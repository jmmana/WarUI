/**
 * WarResultPage with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarResultPage } from './war-result-page.js';
import * as actions from './features/actions.js';
import * as copyableCode from './features/copyable-code.js';
import * as details from './features/details.js';
import * as meta from './features/meta.js';

provideFeatures(WarResultPage, { actions, copyableCode, details, meta });

export * from './war-result-page.js';
