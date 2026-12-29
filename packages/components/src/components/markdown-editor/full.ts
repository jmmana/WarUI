/**
 * WarMarkdownEditor with every feature loaded synchronously: for server
 * rendering, preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarMarkdownEditor } from './war-markdown-editor.js';
import * as commands from './features/commands.js';
import * as exporting from './features/export.js';
import * as find from './features/find.js';
import * as frame from './features/frame.js';
import * as help from './features/help.js';
import * as highlighting from './features/highlighting.js';
import * as navigate from './features/navigate.js';
import * as theming from './features/theming.js';
import * as toolbar from './features/toolbar.js';
import * as typing from './features/typing.js';
import * as views from './features/views.js';

provideFeatures(WarMarkdownEditor, {
  commands,
  export: exporting,
  find,
  frame,
  help,
  highlighting,
  navigate,
  theming,
  toolbar,
  typing,
  views,
});

export * from './war-markdown-editor.js';
