/**
 * WarDashboardLayout with every feature loaded synchronously: for server
 * rendering, preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarDashboardLayout } from './war-dashboard-layout.js';
import * as hidden from './features/hidden.js';
import * as pointer from './features/pointer.js';
import * as styling from './features/styling.js';
import * as theming from './features/theming.js';

provideFeatures(WarDashboardLayout, { hidden, pointer, styling, theming });

export * from './war-dashboard-layout.js';
