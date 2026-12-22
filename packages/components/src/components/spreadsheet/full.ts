/**
 * WarSpreadsheet with every feature loaded synchronously: for preloading and
 * for tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarSpreadsheet } from './war-spreadsheet.js';
import * as files from './features/files.js';
import * as formula from './features/formula.js';
import * as rules from './features/rules.js';
import * as tools from './features/tools.js';

provideFeatures(WarSpreadsheet, { formula, rules, tools, files });

export * from './war-spreadsheet.js';
