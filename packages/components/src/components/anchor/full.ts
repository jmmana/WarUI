/**
 * WarAnchor with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarAnchor } from './war-anchor.js';
import * as copy from './features/copy.js';
import * as discover from './features/discover.js';
import * as list from './features/list.js';
import * as progress from './features/progress.js';
import * as remote from './features/remote.js';
import * as scroll from './features/scroll.js';
import * as top from './features/top.js';

provideFeatures(WarAnchor, {
  copy,
  list,
  scroll,
  discover,
  remote,
  progress,
  top,
});

export * from './war-anchor.js';
