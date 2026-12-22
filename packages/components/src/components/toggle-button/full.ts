/**
 * WarToggleButton with every feature loaded synchronously: for server
 * rendering, preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarToggleButton } from './war-toggle-button.js';
import * as announce from './features/announce.js';
import * as badge from './features/badge.js';
import * as history from './features/history.js';
import * as loading from './features/loading.js';
import * as shortcut from './features/shortcut.js';

provideFeatures(WarToggleButton, { announce, badge, history, loading, shortcut });

export * from './war-toggle-button.js';
