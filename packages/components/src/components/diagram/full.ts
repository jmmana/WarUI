/**
 * WarDiagram with every feature loaded synchronously.
 */
import { provideFeatures } from '../../base/features.js';
import * as connectorRouting from './features/connector-routing.js';
import * as erEditor from './features/er-editor.js';
import * as erTables from './features/er-tables.js';
import * as exportContent from './features/export-content.js';
import * as exportFiles from './features/export-files.js';
import * as htmlOverlay from './features/html-overlay.js';
import * as findBar from './features/find-bar.js';
import * as minimap from './features/minimap.js';
import * as transform from './features/transform.js';
import { WarDiagram } from './war-diagram.js';

provideFeatures(WarDiagram, {
  transform,
  findBar,
  erEditor,
  minimap,
  erTables,
  connectorRouting,
  exportContent,
  exportFiles,
  htmlOverlay,
});

export * from './war-diagram.js';
