/**
 * WarMarkdownEditor with its help feature loaded synchronously: for server
 * rendering, preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarMarkdownEditor } from './war-markdown-editor.js';
import * as help from './features/help.js';

provideFeatures(WarMarkdownEditor, { help });

export * from './war-markdown-editor.js';
