// The catalog type import lets `locales/<lang>` find these texts.
import type {} from '@warlockcode/warui-core/i18n/messages/markdown-editor';
import { registeredMessage } from '@warlockcode/warui-core/i18n/registry';
import { DEFAULT_LABELS } from './markdown-editor-constants.js';
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import type { WarMarkdownEditorMode } from './markdown-editor-types.js';

const ENGLISH: Readonly<Record<string, string>> = {
  modeSwitcher: 'Editor mode',
  panes: 'Editor panes',
  source: 'Markdown source',
  rich: 'Rich text editor',
  preview: 'Preview',
  divider: 'Resize editor and preview',
  tabHint:
    'Press Escape, then Tab, to leave the editor. Tab inserts indentation.',
  stale: 'Updating preview',
  character: 'characters',
  characters: 'characters',
  shortcuts: 'Keyboard shortcuts',
  required: 'Please fill out this field.',
};

/** Returns a built-in text in the editor's language, or its English form. */
export function getMessage(
  editor: MarkdownEditorHost,
  key: string,
  english = ENGLISH[key] ?? key,
): string {
  const element = editor as unknown as HTMLElement;
  const lang =
    element.lang || element.ownerDocument.documentElement.lang || 'en';
  const text = registeredMessage(`markdownEditor_${key}`, lang);
  return typeof text === 'string' ? text : english;
}

/** Labels for the markdown editor. */
export function getLabelTexts(
  editor: MarkdownEditorHost,
): Record<WarMarkdownEditorMode, string> {
  const labels = { ...DEFAULT_LABELS };
  for (const mode of Object.keys(labels) as WarMarkdownEditorMode[])
    labels[mode] = getMessage(editor, `mode_${mode}`, labels[mode]);
  return { ...labels, ...editor.modeLabels };
}
