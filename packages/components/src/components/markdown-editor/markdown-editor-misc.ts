import type { MarkdownEditorHost } from './markdown-editor-host.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';

/** Dialect key for the markdown editor. */
export function getDialectKey(editor: MarkdownEditorHost): string {
  return `${editor.presetName}|${JSON.stringify(editor.dialectOptions ?? {})}|${JSON.stringify(editor.extensions ?? {})}|${getMarkdownEditorInternals(editor).adVersion}`;
}
