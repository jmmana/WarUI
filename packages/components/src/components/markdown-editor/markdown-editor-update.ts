import type { MarkdownEditorHost } from './markdown-editor-host.js';
import type { PropertyValues } from 'lit';
import type { WarMarkdownEditorViewMode } from './markdown-editor-types.js';
import { getCoreMode } from './markdown-editor-view-mode.js';
import { applyCompositionCommit } from './markdown-editor-source.js';
import { devWarn } from '../../base/dev-warn.js';
import { emitHistory } from './markdown-editor-history.js';
import { getAllowedModes, syncDialect } from './markdown-editor-dialect.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import { getViewCapture } from './markdown-editor-scroll.js';
import { mdClamp } from './md-commands.js';
import { mdNormalizeEol } from './md-parse.js';

/** Applies the value and default-value changes, and warns when a value switches between controlled and uncontrolled. */
function applyValueChanges(
  editor: MarkdownEditorHost,
  changed: PropertyValues,
): void {
  const internals = getMarkdownEditorInternals(editor);
  // Anything but an echo of older typing replaces what was typed.
  if (changed.has('value') && internals.answer.receive(mdNormalizeEol(String(editor.value ?? ''))))
    internals.pending = undefined;
  if (
    changed.has('defaultValue') &&
    !internals.ready &&
    editor.value === undefined
  ) {
    internals.internalText = mdNormalizeEol(editor.defaultValue ?? '');
    internals.lastText = editor.text;
    internals.history.reset({
      text: editor.text,
      start: 0,
      end: 0,
    });
  }
  if (
    changed.has('value') &&
    changed.get('value') === undefined &&
    editor.value !== undefined &&
    internals.ready
  ) {
    devWarn(
      'war-markdown-editor',
      'value became controlled.',
    );
  }
  if (
    changed.has('value') &&
    editor.value === undefined &&
    changed.get('value') !== undefined &&
    internals.ready
  ) {
    devWarn(
      'war-markdown-editor',
      'value became uncontrolled.',
    );
    internals.internalText = mdNormalizeEol(String(changed.get('value') ?? ''));
  }
}

/** Records a text change in the history, or resets it when the change came from outside. */
function applyTextChange(editor: MarkdownEditorHost): void {
  const internals = getMarkdownEditorInternals(editor);
  const now = editor.text;
  if (now !== internals.lastText) {
    const before = internals.lastText;
    internals.lastText = now;
    if (!internals.replaying) {
      const meta = internals.meta;
      internals.meta = undefined;
      if (meta) {
        internals.history.record(
          { text: now, ...getSelectionAfter(editor, now) },
          meta.group,
        );
        emitHistory(editor);
      } else if (editor.historyPolicy === 'record-external') {
        internals.history.record({
          text: now,
          start: mdClamp(internals.sel.start, 0, now.length),
          end: mdClamp(internals.sel.end, 0, now.length),
        });
        emitHistory(editor);
      } else
        internals.history.reset({
          text: now,
          start: 0,
          end: 0,
        });
    }
    void before;
  }
}

/** Applies the mode and modes changes, keeping the view anchored. */
function applyModeChanges(
  editor: MarkdownEditorHost,
  changed: PropertyValues,
): void {
  const internals = getMarkdownEditorInternals(editor);
  if (changed.has('mode') && editor.mode !== undefined && internals.ready) {
    const previous =
      (changed.get('mode') as WarMarkdownEditorViewMode | undefined) ??
      internals.modeInternal;
    if (previous !== editor.mode) {
      applyCompositionCommit(editor);
      getViewCapture(editor, getCoreMode(previous));
      internals.restore = true;
    }
  }
  if (changed.has('modes') && internals.ready) {
    const allowed = getAllowedModes(editor);
    if (
      editor.mode === undefined &&
      !allowed.includes(getCoreMode(internals.modeInternal))
    ) {
      const previous = internals.modeInternal;
      getViewCapture(editor);
      internals.modeInternal = allowed[0]!;
      internals.restore = true;
      editor.emit('modechange', {
        mode: internals.modeInternal,
        previous,
        source: 'config',
        reason: 'api',
      });
    }
  }
}

/** Will update for the markdown editor. */
export function applyUpdateChanges(
  editor: MarkdownEditorHost,
  changed: PropertyValues,
): void {
  syncDialect(editor);
  applyValueChanges(editor, changed);
  applyTextChange(editor);
  applyModeChanges(editor, changed);
}

/** Selection after for the markdown editor. */
export function getSelectionAfter(
  editor: MarkdownEditorHost,
  text: string,
): { start: number; end: number } {
  const internals = getMarkdownEditorInternals(editor);
  return {
    start: mdClamp(internals.sel.start, 0, text.length),
    end: mdClamp(internals.sel.end, 0, text.length),
  };
}
