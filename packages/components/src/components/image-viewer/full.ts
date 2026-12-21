/**
 * WarImageViewer with every feature loaded synchronously.
 */
import { provideFeatures } from '../../base/features.js';
import * as actions from './features/actions.js';
import * as editor from './features/editor.js';
import * as inspector from './features/inspector.js';
import * as metadata from './features/metadata.js';
import * as overlays from './features/overlays.js';
import * as panels from './features/panels.js';
import * as stage from './features/stage.js';
import * as tiles from './features/tiles.js';
import { WarImageViewer } from './war-image-viewer.js';

provideFeatures(WarImageViewer, {
  metadata,
  actions,
  stage,
  tiles,
  inspector,
  editor,
  panels,
  overlays,
});

export * from './war-image-viewer.js';
