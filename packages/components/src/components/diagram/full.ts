/**
 * WarDiagram with every feature loaded synchronously.
 */
import { provideFeatures } from '../../base/features.js';
import * as erEditor from './features/er-editor.js';
import * as findBar from './features/find-bar.js';
import * as transform from './features/transform.js';
import { WarDiagram } from './war-diagram.js';

provideFeatures(WarDiagram, {
  transform,
  findBar,
  erEditor,
});

export * from './war-diagram.js';
