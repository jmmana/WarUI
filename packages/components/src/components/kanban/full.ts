/**
 * WarKanban with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarKanban } from './war-kanban.js';
import * as board from './features/board.js';

provideFeatures(WarKanban, { board });

export * from './war-kanban.js';
