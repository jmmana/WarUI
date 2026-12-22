/**
 * WarImageEditor with every feature loaded synchronously: for preloading and
 * for tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import * as adjust from './features/adjust.js';
import * as annotate from './features/annotate.js';
import * as crop from './features/crop.js';
import * as editor from './features/editor.js';
import * as exportTool from './features/export.js';
import { WarImageEditor } from './war-image-editor.js';

provideFeatures(WarImageEditor, {
  editor,
  crop,
  adjust,
  annotate,
  export: exportTool,
});

export * from './war-image-editor.js';
