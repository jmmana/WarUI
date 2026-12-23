/**
 * WarPdfViewer with every feature loaded synchronously: for server rendering,
 * preloading and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import * as output from './features/output.js';
import * as pages from './features/pages.js';
import * as search from './features/search.js';
import * as sidebar from './features/sidebar.js';
import * as toolbar from './features/toolbar.js';
import { WarPdfViewer } from './war-pdf-viewer.js';

provideFeatures(WarPdfViewer, { pages, toolbar, search, sidebar, output });

export * from './war-pdf-viewer.js';
