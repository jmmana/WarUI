/**
 * WarDocumentViewer with every feature loaded synchronously.
 */
import { provideFeatures } from '../../base/features.js';
import * as fallback from './features/fallback.js';
import * as fileDrop from './features/file-drop.js';
import * as password from './features/password.js';
import { WarDocumentViewer } from './war-document-viewer.js';

provideFeatures(WarDocumentViewer, {
  password,
  fallback,
  fileDrop,
});

export * from './war-document-viewer.js';
