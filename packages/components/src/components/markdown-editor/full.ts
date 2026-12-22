/**
 * WarMarkdownEditor with every feature loaded synchronously: for server
 * rendering, preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarMarkdownEditor } from './war-markdown-editor.js';
import * as help from './features/help.js';
import * as highlighting from './features/highlighting.js';
import * as views from './features/views.js';

provideFeatures(WarMarkdownEditor, { help, highlighting, views });

export * from './war-markdown-editor.js';
