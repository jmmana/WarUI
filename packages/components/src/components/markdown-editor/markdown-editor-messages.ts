import { DEFAULT_LABELS } from './markdown-editor-constants.js';
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import type { WarMarkdownEditorMode } from './markdown-editor-types.js';

/** Msg for the markdown editor. */
export function getMessage(editor: MarkdownEditorHost, key: string): string {
  const m: Record<string, string> = {
    modeSwitcher: 'Editor mode',
    panes: 'Editor panes',
    source: 'Markdown source',
    rich: 'Rich text editor',
    preview: 'Preview',
    divider: 'Resize editor and preview',
    tabHint:
      'Press Escape, then Tab, to leave the editor. Tab inserts indentation.',
    stale: 'Updating preview',
    characters: 'characters',
    shortcuts: 'Keyboard shortcuts',
  };
  return m[key] ?? key;
}

/** Labels for the markdown editor. */
export function getLabelTexts(
  editor: MarkdownEditorHost,
): Record<WarMarkdownEditorMode, string> {
  return { ...DEFAULT_LABELS, ...editor.modeLabels };
}
