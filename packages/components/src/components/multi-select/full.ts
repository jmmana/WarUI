/**
 * WarMultiSelect with every feature loaded synchronously: for server
 * rendering, preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarMultiSelect } from './war-multi-select.js';
import * as chips from './features/chips.js';
import * as columns from './features/columns.js';
import * as errors from './features/errors.js';
import * as forms from './features/forms.js';
import * as groupBy from './features/group-by.js';
import * as source from './features/source.js';
import * as toolbar from './features/toolbar.js';

provideFeatures(WarMultiSelect, { chips, columns, errors, forms, groupBy, source, toolbar });
