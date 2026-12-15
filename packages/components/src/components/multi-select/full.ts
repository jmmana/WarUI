/**
 * WarMultiSelect with every feature loaded synchronously: for server
 * rendering, preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarMultiSelect } from './war-multi-select.js';
import * as columns from './features/columns.js';
import * as toolbar from './features/toolbar.js';

provideFeatures(WarMultiSelect, { columns, toolbar });
