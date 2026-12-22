/**
 * WarCodeEditor with every feature loaded synchronously: for preloading and
 * for tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarCodeEditor } from './war-code-editor.js';
import * as commands from './features/commands.js';
import * as view from './features/view.js';
import * as language from './features/language.js';
import * as editing from './features/editing.js';
import * as search from './features/search.js';
import * as complete from './features/complete.js';
import * as diagnostics from './features/diagnostics.js';
import * as format from './features/format.js';

provideFeatures(WarCodeEditor, {
  commands,
  view,
  language,
  editing,
  search,
  complete,
  diagnostics,
  format,
});

export * from './war-code-editor.js';
