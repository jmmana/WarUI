/**
 * WarPagination with every feature loaded synchronously.
 */
import { provideFeatures } from '../../base/features.js';
import { WarPagination } from './war-pagination.js';
import * as size from './features/size.js';
import * as jumper from './features/jumper.js';
import * as ellipsis from './features/ellipsis.js';

provideFeatures(WarPagination, { size, jumper, ellipsis });

export * from './war-pagination.js';
