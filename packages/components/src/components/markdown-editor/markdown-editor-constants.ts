import type {
  WarMarkdownEditorKeyBindings,
  WarMarkdownEditorMode,
} from './markdown-editor-types.js';

export { warMarkdownEditorModes } from './markdown-editor-base-content-properties.js';

export const warMarkdownEditorDefaultBindings: WarMarkdownEditorKeyBindings = {
  modeSource: 'Mod+Alt+1',
  modeWysiwyg: 'Mod+Alt+2',
  modeSplit: 'Mod+Alt+3',
  modePreview: 'Mod+Alt+4',
  focusSource: 'Mod+Alt+S',
  focusPreview: 'Mod+Alt+P',
  undo: 'Mod+Z',
  redo: 'Mod+Shift+Z',
  help: 'Mod+Alt+H',
  find: 'Mod+F',
  replace: 'Mod+H',
  goToLine: 'Mod+G',
  footnote: 'F12',
  footnoteAlternate: 'Alt+Enter',
};

export const ACTION_MODE: Record<string, WarMarkdownEditorMode> = {
  modeSource: 'source',
  modeWysiwyg: 'wysiwyg',
  modeSplit: 'split',
  modePreview: 'preview',
};

export const DEFAULT_LABELS: Record<WarMarkdownEditorMode, string> = {
  source: 'Source',
  wysiwyg: 'Rich',
  split: 'Split',
  preview: 'Preview',
};

/** Is mac for the markdown editor. */
export const isMac = (): boolean =>
  typeof navigator !== 'undefined' &&
  /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent || '');
