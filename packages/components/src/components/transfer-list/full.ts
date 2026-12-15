/**
 * WarTransferList with its history feature loaded synchronously: for server
 * rendering, preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarTransferList } from './war-transfer-list.js';
import * as history from './features/history.js';

provideFeatures(WarTransferList, { history });

export * from './war-transfer-list.js';
