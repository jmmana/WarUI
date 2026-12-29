import {
  ACTION_MODE,
  warMarkdownEditorDefaultBindings,
} from './markdown-editor-constants.js';
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import type {
  WarMarkdownEditorKeyBindings,
  WarMarkdownEditorMode,
} from './markdown-editor-types.js';
import { applyModeRequest, focusPane } from './markdown-editor-layout.js';
import { applyRedo, applyUndo } from './markdown-editor-history.js';
import { getSelection } from './markdown-editor-value.js';
import { applyState } from './markdown-editor-source.js';
import { getEditUnit } from './markdown-editor-selection.js';
import { getAllowedModes } from './markdown-editor-dialect.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import { mdIndent } from './md-commands.js';

/** Whether the caret is inside a `[^label]` or on a footnote's definition line. */
function isCaretOnFootnote(editor: MarkdownEditorHost): boolean {
  const { start } = getSelection(editor);
  const from = editor.text.lastIndexOf('\n', start - 1) + 1;
  const line = editor.text
    .slice(from)
    .split('\n')[0]!
    .replace(/`[^`]*`/g, (code) => ' '.repeat(code.length));
  if (/^ {0,3}\[\^[^\]\s]+\]:/.test(line)) return true;
  return [...line.matchAll(/\[\^[^\]\s]+\]/g)].some(
    (found) =>
      start >= from + found.index &&
      start <= from + found.index + found[0].length,
  );
}

/** Render help for the markdown editor. */
export function renderHelp(editor: MarkdownEditorHost): unknown {
  return editor.renderFeature('help', editor);
}

/** Handle source key for the markdown editor. */
export function handleSourceKey(
  editor: MarkdownEditorHost,
  event: KeyboardEvent,
): void {
  const internals = getMarkdownEditorInternals(editor);
  const ta = event.target as HTMLTextAreaElement;
  if (event.key === 'Escape') {
    internals.escapeArmed = true;
    return;
  }
  if (
    event.key === 'Tab' &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey
  ) {
    if (internals.escapeArmed) {
      internals.escapeArmed = false;
      return;
    }
    if (editor.readOnly) return;
    event.preventDefault();
    const next = mdIndent(
      { text: ta.value, start: ta.selectionStart, end: ta.selectionEnd },
      getEditUnit(editor),
      event.shiftKey,
    );
    applyState(editor, next, 'user', 'indent');
    return;
  }
  internals.escapeArmed = false;
}

/** Bindings for the markdown editor. */
export function getKeyBindings(
  editor: MarkdownEditorHost,
): WarMarkdownEditorKeyBindings {
  return { ...warMarkdownEditorDefaultBindings, ...editor.keyBindings };
}

/** Human readable label of a binding for the current platform. */
export function getShortcutLabel(
  editor: MarkdownEditorHost,
  binding: string,
): string {
  const mac = editor.isMac;
  return binding
    .split('+')
    .map((part) => {
      if (part === 'Mod') return mac ? '⌘' : 'Ctrl';
      if (part === 'Alt') return mac ? '⌥' : 'Alt';
      if (part === 'Shift') return mac ? '⇧' : 'Shift';
      return part;
    })
    .join(mac ? '' : '+');
}

/** Matches value for the markdown editor. */
export function isShortcutMatch(
  editor: MarkdownEditorHost,
  binding: string,
  event: KeyboardEvent,
): boolean {
  const parts = binding.split('+');
  const key = parts[parts.length - 1]!.toLowerCase();
  const wantMod = parts.includes('Mod');
  const mod = editor.isMac ? event.metaKey : event.ctrlKey;
  if (wantMod !== mod) return false;
  if (parts.includes('Alt') !== event.altKey) return false;
  if (parts.includes('Shift') !== event.shiftKey) return false;
  return (
    event.key.toLowerCase() === key ||
    event.code === `Digit${key}` ||
    event.code === `Key${key.toUpperCase()}`
  );
}

/** Handle key down for the markdown editor. */
export function handleKeyDown(
  editor: MarkdownEditorHost,
  event: KeyboardEvent,
): void {
  if (!editor.shortcutsEnabled || event.defaultPrevented || editor.disabled)
    return;
  const target = event.composedPath()[0] as HTMLElement | undefined;
  if (target?.closest('.divider')) return;
  for (const [action, binding] of Object.entries(getKeyBindings(editor))) {
    if (!binding || !isShortcutMatch(editor, binding, event)) continue;
    if (
      /^(undo|redo|footnote)/.test(action) &&
      !target?.matches('textarea, .rich')
    )
      continue;
    // Away from a footnote, F12 and Alt+Enter stay with the browser.
    if (action.startsWith('footnote') && !isCaretOnFootnote(editor)) continue;
    const mode = ACTION_MODE[action];
    if (mode && !getAllowedModes(editor).includes(mode)) return;
    if (
      !editor.emit('shortcut', { action, binding, event }, { cancelable: true })
    )
      return;
    event.preventDefault();
    handleAction(editor, action);
    return;
  }
}

/** Run action for the markdown editor. */
export function handleAction(editor: MarkdownEditorHost, action: string): void {
  const mode = ACTION_MODE[action];
  if (mode) applyModeRequest(editor, mode, 'shortcut');
  else if (action === 'focusSource') focusPane(editor, 'source');
  else if (action === 'focusPreview') focusPane(editor, 'preview');
  else if (action === 'undo') applyUndo(editor);
  else if (action === 'redo') applyRedo(editor);
  else if (action === 'find') void editor.openFind();
  else if (action === 'replace') void editor.openReplace();
  else if (action === 'goToLine') void editor.openGoToLine();
  else if (action.startsWith('footnote')) void editor.jumpFootnote();
  else if (action === 'help') {
    if (editor.helpOpen) closeShortcutHelp(editor);
    else openShortcutHelp(editor);
  }
}

/** Open shortcut help for the markdown editor. */
export function openShortcutHelp(editor: MarkdownEditorHost): void {
  editor.helpOpen = true;
}

/** Close shortcut help for the markdown editor. */
export function closeShortcutHelp(editor: MarkdownEditorHost): void {
  editor.helpOpen = false;
}

/** On tab key for the markdown editor. */
export function handleTabKey(
  editor: MarkdownEditorHost,
  event: KeyboardEvent,
  modes: readonly WarMarkdownEditorMode[],
  current: WarMarkdownEditorMode,
): void {
  const i = modes.indexOf(current);
  let next = -1;
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown')
    next = (i + 1) % modes.length;
  else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp')
    next = (i - 1 + modes.length) % modes.length;
  else if (event.key === 'Home') next = 0;
  else if (event.key === 'End') next = modes.length - 1;
  if (next < 0) return;
  event.preventDefault();
  applyModeRequest(editor, modes[next]!, 'user');
  void editor.updateComplete.then(() =>
    editor.renderRoot
      .querySelector<HTMLElement>(`.mode[data-mode="${modes[next]}"]`)
      ?.focus(),
  );
}
