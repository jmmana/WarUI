/**
 * WarRichTextEditor with its toolbar feature loaded synchronously: for server
 * rendering, preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarRichTextEditor } from './war-rich-text-editor.js';
import * as toolbar from './features/toolbar.js';

provideFeatures(WarRichTextEditor, { toolbar });

export * from './war-rich-text-editor.js';
