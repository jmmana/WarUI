import type { MarkdownEditorHost } from './markdown-editor-host.js';
import { type MdState, mdClamp } from './md-commands.js';
import type { WarMarkdownEditorChangeOrigin } from './markdown-editor-types.js';
import { applyRedo, applyUndo } from './markdown-editor-history.js';
import { emitViewStateChange } from './markdown-editor-value.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import { mdNormalizeEol } from './md-parse.js';
import {
  setSourceSelection,
  syncSelectionFrom,
} from './markdown-editor-selection.js';

/** Maps the textarea selection through the edit that turns its value into `next`. */
function getMappedSelection(
  editor: MarkdownEditorHost,
  ta: HTMLTextAreaElement,
  next: string,
): { start: number; end: number } {
  const prev = ta.value;
  let p = 0;
  const max = Math.min(prev.length, next.length);
  while (p < max && prev[p] === next[p]) p++;
  let s = 0;
  while (s < max - p && prev[prev.length - 1 - s] === next[next.length - 1 - s])
    s++;
  const delta = next.length - prev.length;
  const map = (o: number): number => {
    if (editor.externalUpdatePolicy === 'replace')
      return Math.min(o, next.length);
    if (o <= p) return o;
    if (o >= prev.length - s) return o + delta;
    return p;
  };
  return { start: map(ta.selectionStart), end: map(ta.selectionEnd) };
}

/** Brings the textarea in line with the value, mapping the caret through the change. */
export function syncSource(editor: MarkdownEditorHost): void {
  const internals = getMarkdownEditorInternals(editor);
  const ta = editor.sourceElement;
  if (!ta || internals.composing) return;
  const next = editor.text;
  if (!ta.dataset['ready']) {
    // A fresh textarea starts from the stored selection; there is nothing to map.
    ta.dataset['ready'] = '1';
    ta.value = next;
    internals.selectionDirty = true;
    applySavedSelection(editor, ta);
    return;
  }
  if (ta.value === next) {
    applySavedSelection(editor, ta);
    return;
  }
  const scrollTop = ta.scrollTop;
  // A selection that was set on purpose (undo, redo) wins over the mapped one.
  if (internals.selectionDirty) {
    ta.value = next;
    ta.scrollTop = scrollTop;
    applySavedSelection(editor, ta);
    return;
  }
  const { start, end } = getMappedSelection(editor, ta, next);
  ta.value = next;
  ta.scrollTop = scrollTop;
  try {
    ta.setSelectionRange(
      start,
      end,
      internals.sel.direction === 'backward' ? 'backward' : 'forward',
    );
  } catch {
    /* selection is not settable on detached textareas */
  }
  internals.sel = {
    start,
    end,
    direction: internals.sel.direction,
  };
}

/** Apply saved selection for the markdown editor. */
export function applySavedSelection(
  editor: MarkdownEditorHost,
  ta: HTMLTextAreaElement,
): void {
  const internals = getMarkdownEditorInternals(editor);
  if (internals.restore || internals.selectionDirty) {
    internals.selectionDirty = false;
    const len = ta.value.length;
    try {
      ta.setSelectionRange(
        mdClamp(internals.sel.start, 0, len),
        mdClamp(internals.sel.end, 0, len),
        internals.sel.direction === 'backward' ? 'backward' : 'forward',
      );
    } catch {
      /* ignore */
    }
  }
}

/** Handle input for the markdown editor. */
export function handleInput(editor: MarkdownEditorHost, event: Event): void {
  const internals = getMarkdownEditorInternals(editor);
  const ta = event.target as HTMLTextAreaElement;
  const inputType = (event as InputEvent).inputType ?? 'insertText';
  if (editor.readOnly) {
    ta.value = editor.text;
    return;
  }
  if (internals.composing) {
    internals.compositionValue = ta.value;
    editor.emit('input', { value: ta.value, composing: true });
    return;
  }
  syncSelectionFrom(editor, ta);
  const origin: WarMarkdownEditorChangeOrigin =
    inputType === 'insertFromPaste'
      ? 'paste'
      : inputType === 'insertFromDrop'
        ? 'drop'
        : 'user';
  const data = (event as InputEvent).data ?? '';
  let group = '';
  if (inputType === 'insertText' && data !== '' && !/\s/.test(data))
    group = 'type';
  else if (inputType.startsWith('delete') && !/\s/.test(data)) group = 'delete';
  editor.emit('input', { value: ta.value, composing: false });
  applyCommit(editor, ta.value, origin, group);
}

/** Handle before input for the markdown editor. */
export function handleBeforeInput(
  editor: MarkdownEditorHost,
  event: Event,
): void {
  const type = (event as InputEvent).inputType;
  if (type === 'historyUndo') {
    event.preventDefault();
    applyUndo(editor);
  } else if (type === 'historyRedo') {
    event.preventDefault();
    applyRedo(editor);
  } else if (editor.readOnly && type) {
    event.preventDefault();
    editor.emit('editattempt', {
      type: type.startsWith('delete') ? 'delete' : 'input',
      inputType: type,
    });
  }
}

/** Guard edit for the markdown editor. */
export function resolveEditGuard(
  editor: MarkdownEditorHost,
  event: Event,
  type: string,
): void {
  if (editor.readOnly || editor.disabled) {
    event.preventDefault();
    editor.emit('editattempt', { type });
  }
}

/** Applies new text from the user or the API. Controlled editors only propose it. */
export function applyCommit(
  editor: MarkdownEditorHost,
  next: string,
  origin: WarMarkdownEditorChangeOrigin,
  group: string = '',
): void {
  const internals = getMarkdownEditorInternals(editor);
  const normalized = mdNormalizeEol(next);
  const previous = editor.text;
  if (normalized === previous) return;
  // Inside an undo group, what the API writes joins it.
  internals.meta = {
    origin,
    group: group || (origin === 'api' ? internals.commandGroup : ''),
  };
  // A framework answers after the event: keep the text on screen until then.
  const isProposal = editor.isControlled && editor.answerWait > 0;
  if (!editor.isControlled) internals.internalText = normalized;
  if (isProposal) internals.answer.send((internals.pending = normalized));
  editor.requestUpdate();
  editor.emit('change', { value: normalized, previousValue: previous, origin });
  if (isProposal) internals.answer.listen();
  emitViewStateChange(editor);
}

/** Handle composition start for the markdown editor. */
export function handleCompositionStart(editor: MarkdownEditorHost): void {
  getMarkdownEditorInternals(editor).composing = true;
  editor.emit('compositionstart', {});
}

/** Handle composition end for the markdown editor. */
export function handleCompositionEnd(
  editor: MarkdownEditorHost,
  event: Event,
): void {
  const internals = getMarkdownEditorInternals(editor);
  if (!internals.composing) return;
  internals.composing = false;
  const ta =
    (event.target as HTMLTextAreaElement | null) ?? editor.sourceElement;
  editor.emit('compositionend', {});
  if (ta) {
    syncSelectionFrom(editor, ta);
    applyCommit(editor, ta.value, 'user', '');
  }
  internals.compositionValue = undefined;
}

/** Ends any composition now, so a mode switch commits it exactly once. */
export function applyCompositionCommit(editor: MarkdownEditorHost): void {
  const internals = getMarkdownEditorInternals(editor);
  if (!internals.composing) return;
  const ta = editor.sourceElement;
  internals.composing = false;
  editor.emit('compositionend', {});
  if (ta) applyCommit(editor, ta.value, 'user', '');
}

/** Writes an edited state into the textarea and commits it. */
export function applyState(
  editor: MarkdownEditorHost,
  state: MdState,
  origin: WarMarkdownEditorChangeOrigin,
  group: string = '',
): void {
  const ta = editor.sourceElement;
  if (ta) {
    ta.value = state.text;
    ta.setSelectionRange(state.start, state.end);
    syncSelectionFrom(editor, ta);
  } else
    setSourceSelection(editor, {
      start: state.start,
      end: state.end,
      direction: 'none',
    });
  applyCommit(editor, state.text, origin, group);
}
