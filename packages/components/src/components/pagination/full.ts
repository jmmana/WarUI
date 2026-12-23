/**
 * WarPagination with every feature loaded synchronously.
 */
import { provideFeatures } from '../../base/features.js';
import { WarPagination } from './war-pagination.js';
import * as size from './features/size.js';
import * as jumper from './features/jumper.js';
import * as info from './features/info.js';
import * as more from './features/more.js';
import * as ellipsis from './features/ellipsis.js';
import * as source from './features/source.js';

provideFeatures(WarPagination, { size, jumper, info, more, ellipsis, source });

export * from './war-pagination.js';
