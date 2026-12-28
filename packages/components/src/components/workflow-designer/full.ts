/**
 * WarWorkflowDesigner with every feature loaded synchronously: for preloading
 * and for tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import '../diagram/full.js';
import * as canvas from './features/canvas.js';
import * as editing from './features/editing.js';
import * as labels from './features/labels.js';
import * as properties from './features/properties.js';
import * as selection from './features/selection.js';
import * as validation from './features/validation.js';
import { WarWorkflowDesigner } from './war-workflow-designer.js';

provideFeatures(WarWorkflowDesigner, {
  editing,
  validation,
  properties,
  selection,
  canvas,
  labels,
});

export * from './war-workflow-designer.js';
