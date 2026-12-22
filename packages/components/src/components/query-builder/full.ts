/**
 * WarQueryBuilder with every feature loaded synchronously: for server
 * rendering, preloading, and a first paint with no late parts.
 */
import { provideFeatures } from '../../base/features.js';
import { WarQueryBuilder } from './war-query-builder.js';
import * as options from './features/options.js';
import * as reorder from './features/reorder.js';
import * as text from './features/text.js';

provideFeatures(WarQueryBuilder, { text, reorder, options });

export * from './war-query-builder.js';
