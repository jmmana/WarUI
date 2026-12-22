/**
 * WarDataList with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarDataList } from './war-data-list.js';
import * as toolbar from './features/toolbar.js';
import * as pager from './features/pager.js';
import * as indexbar from './features/indexbar.js';
import * as streaming from './features/streaming.js';
import * as drag from './features/drag.js';
import * as provider from './features/provider.js';

provideFeatures(WarDataList, { toolbar, pager, indexbar, streaming, drag, provider });

export * from './war-data-list.js';
