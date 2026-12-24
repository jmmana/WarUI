import type { MarkdownEditorHost } from './markdown-editor-host.js';
import type {
  WarMarkdownEditorChangeOrigin,
  WarMarkdownEditorSelection,
  WarMarkdownEditorViewState,
} from './markdown-editor-types.js';
import {
  applyCommit,
  applySavedSelection,
  applyState,
} from './markdown-editor-source.js';
import {
  getSnapOffset,
  setSourceSelection,
  syncSelectionFrom,
} from './markdown-editor-selection.js';
import { devWarn } from '../../base/dev-warn.js';
import { getAllowedModes } from './markdown-editor-dialect.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import { getScrollAnchor } from './markdown-editor-scroll.js';
import { mdClamp, mdReplace } from './md-commands.js';

/** Focus for the markdown editor. */
export function focusMarkdownEditor(
  editor: MarkdownEditorHost,
  options?: FocusOptions,
): void {
  if (!editor.isConnected) {
    devWarn(
      'war-markdown-editor',
      'focus() called before the editor was connected.',
    );
    return;
  }
  const mode = editor.currentMode;
  const target =
    mode === 'wysiwyg'
      ? editor.richElement
      : mode === 'preview'
        ? editor.previewElement
        : editor.sourceElement;
  if (target) target.focus(options);
  else
    void editor.updateComplete.then(() => focusMarkdownEditor(editor, options));
}

/** Sets the markdown. A controlled editor emits war-change and waits for the host to update value. */
export function setValue(
  editor: MarkdownEditorHost,
  value: string,
  origin: WarMarkdownEditorChangeOrigin = 'api',
): void {
  if (!editor.isConnected) {
    devWarn(
      'war-markdown-editor',
      'setValue() called while the editor is not connected.',
    );
    return;
  }
  applyCommit(editor, String(value ?? ''), origin, '');
}

/** Get selection for the markdown editor. */
export function getSelection(
  editor: MarkdownEditorHost,
): WarMarkdownEditorSelection {
  const internals = getMarkdownEditorInternals(editor);
  const ta = editor.sourceElement;
  if (ta && internals.focused) syncSelectionFrom(editor, ta);
  return { ...internals.sel };
}

/** Set selection for the markdown editor. */
export function setSelection(
  editor: MarkdownEditorHost,
  start: number,
  end: number = start,
  direction: WarMarkdownEditorSelection['direction'] = 'forward',
): void {
  const text = editor.text;
  const snap = (o: number): number =>
    getSnapOffset(
      editor,
      text,
      mdClamp(Math.trunc(Number(o) || 0), 0, text.length),
    );
  let s = snap(start);
  let e = snap(end);
  if (s > e) [s, e] = [e, s];
  const internals = getMarkdownEditorInternals(editor);
  const next: WarMarkdownEditorSelection = {
    start: s,
    end: e,
    direction: s === e ? 'none' : direction,
  };
  internals.selectionDirty = true;
  // The textarea first: a listener that asks for the selection reads it.
  internals.sel = next;
  const ta = editor.sourceElement;
  if (ta) applySavedSelection(editor, ta);
  setSourceSelection(editor, next);
}

/** Replace selection for the markdown editor. */
export function applySelection(
  editor: MarkdownEditorHost,
  insert: string,
  select: 'end' | 'inserted' = 'end',
): void {
  const sel = getSelection(editor);
  const next = mdReplace(
    { text: editor.text, start: sel.start, end: sel.end },
    sel.start,
    sel.end,
    String(insert),
    select,
  );
  applyState(editor, next, 'api');
}

/** Get view state for the markdown editor. */
export function getViewState(
  editor: MarkdownEditorHost,
): WarMarkdownEditorViewState {
  const scroll = getScrollAnchor(editor) ??
    getMarkdownEditorInternals(editor).scroll ?? { line: 0, offset: 0 };
  return {
    version: 1,
    mode: editor.currentMode,
    selection: getSelection(editor),
    scroll: { line: scroll.line, offset: scroll.offset },
    splitRatio: editor.currentSplitRatio,
    length: editor.text.length,
  };
}

/** Restores a saved view. Invalid input is ignored; positions are clamped to the current document. */
export function applyViewState(
  editor: MarkdownEditorHost,
  state: unknown,
): boolean {
  const internals = getMarkdownEditorInternals(editor);
  const s = state as Partial<WarMarkdownEditorViewState> | null;
  if (!s || typeof s !== 'object' || s.version !== 1) return false;
  const text = editor.text;
  if (
    s.mode &&
    getAllowedModes(editor).includes(s.mode) &&
    editor.mode === undefined
  )
    internals.modeInternal = s.mode;
  if (
    typeof s.splitRatio === 'number' &&
    Number.isFinite(s.splitRatio) &&
    editor.splitRatio === undefined
  )
    internals.splitInternal = mdClamp(s.splitRatio, 0.1, 0.9);
  if (s.selection && typeof s.selection.start === 'number') {
    const a = mdClamp(Math.trunc(s.selection.start), 0, text.length);
    const b = mdClamp(Math.trunc(Number(s.selection.end ?? a)), 0, text.length);
    setSourceSelection(
      editor,
      {
        start: Math.min(a, b),
        end: Math.max(a, b),
        direction: s.selection.direction ?? 'none',
      },
      true,
    );
  }
  if (s.scroll && typeof s.scroll.line === 'number') {
    internals.scroll = {
      line: mdClamp(
        Math.trunc(s.scroll.line),
        0,
        Math.max(0, text.split('\n').length - 1),
      ),
      offset: mdClamp(Number(s.scroll.offset) || 0, 0, 1),
    };
  }
  internals.restore = true;
  editor.requestUpdate();
  return true;
}

/** View state changed for the markdown editor. */
export function emitViewStateChange(editor: MarkdownEditorHost): void {
  if (!getMarkdownEditorInternals(editor).ready) return;
  editor.emit('viewstatechange', getViewState(editor));
}
