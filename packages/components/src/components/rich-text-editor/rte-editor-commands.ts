import 'lit';
import '../../base/registration.js';
import '../../base/war-element.js';
import './rte-commands.js';
import './rte-core.js';
import { resolveAttrs, tokensOf } from './rte-doc.js';
import './rte-serialize.js';
import './rte-schema.js';
import './rte-state.js';
import './rte-marks.js';
import './rte-styles.js';
import './rte-view.js';
import type { WarRichTextEditorAttrIssue, WarRichTextEditorBookmark, WarRichTextEditorNode, WarRichTextEditorOrigin, WarRichTextEditorTrackedPosition, WarRichTextEditorTransaction } from './rte-public.js';
import '../../base/features.js';

import { type RichTextEditorHost } from './rte-editor-host.js';
import './rte-editor-internals.js';
import './rte-editor-document.js';
import { fireEditorEvent } from './rte-editor-events.js';

/** Executes execute for WarRichTextEditor. */
export function execute(host: RichTextEditorHost, command: string, ...args: unknown[]): boolean {
  return host.core.runAsUser(command, ...args);

}

/** Executes runCommand for WarRichTextEditor. */
export function runCommand(host: RichTextEditorHost, command: string, ...args: unknown[]): boolean {
  return host.core.run(command, ...args);

}

/** Executes canExecute for WarRichTextEditor. */
export function canExecute(host: RichTextEditorHost, command: string, ...args: unknown[]): boolean {
  return host.core.canExecute(command, ...args);

}

/** Executes undo for WarRichTextEditor. */
export function undo(host: RichTextEditorHost): boolean {
  return host.core.editable || host.allowApiChangesWhenReadOnly
    ? host.core.undo()
    : false;

}

/** Executes redo for WarRichTextEditor. */
export function redo(host: RichTextEditorHost): boolean {
  return host.core.editable || host.allowApiChangesWhenReadOnly
    ? host.core.redo()
    : false;

}

/** Executes canUndo for WarRichTextEditor. */
export function canUndo(host: RichTextEditorHost): boolean {
  return host.core.canUndo();

}

/** Executes canRedo for WarRichTextEditor. */
export function canRedo(host: RichTextEditorHost): boolean {
  return host.core.canRedo();

}

/** Executes closeHistoryGroup for WarRichTextEditor. */
export function closeHistoryGroup(host: RichTextEditorHost): void {
  host.core.closeHistoryGroup();

}

/** Executes getHistoryDepthUsed for WarRichTextEditor. */
export function getHistoryDepthUsed(host: RichTextEditorHost): number {
  return host.core.history.depth;

}

/** Executes handleEditorInsertText for WarRichTextEditor. */
export function handleEditorInsertText(host: RichTextEditorHost, text: string): boolean {
  return host.core.insertText(text, 'api');

}

/** Executes handleEditorInsertContent for WarRichTextEditor. */
export function handleEditorInsertContent(host: RichTextEditorHost, content: WarRichTextEditorNode | WarRichTextEditorNode[],): boolean {
  return host.core.run('insertContent', content);

}

/** Updates the attributes of the node at `pos` as one undoable step; values are coerced or rejected by `attrPolicy`. */
export function handleEditorUpdateAttributes(host: RichTextEditorHost, pos: number, attrs: Record<string, unknown>): boolean {
  const core = host.core;
  const tok = tokensOf(core.getValue())[pos];
  if (!tok || (tok.k !== 'o' && tok.k !== 'l')) return false;
  const issues: WarRichTextEditorAttrIssue[] = [];
  const merged = resolveAttrs(
    core.schema.nodes[tok.type]?.spec.attrs,
    { ...(tok.attrs ?? {}), ...attrs },
    host.attrPolicy,
    issues,
    tok.type,
  );
  for (const i of issues) fireEditorEvent(host, 'attributeerror', i, 'onAttributeError');
  if (!merged) return false;
  return core.run('updateAttributes', pos, merged);

}

/** Executes getBookmark for WarRichTextEditor. */
export function getBookmark(host: RichTextEditorHost): WarRichTextEditorBookmark {
  return host.core.getBookmark();

}

/** Executes restoreBookmark for WarRichTextEditor. */
export function restoreBookmark(host: RichTextEditorHost, bookmark: WarRichTextEditorBookmark): void {
  host.core.restoreBookmark(bookmark);

}

/** A position that follows edits; read its pos and deleted flags. */
export function trackPosition(host: RichTextEditorHost, pos: number, assoc: number = 1,): WarRichTextEditorTrackedPosition {
  return host.core.trackPosition(pos, assoc);

}

/** Executes createTransaction for WarRichTextEditor. */
export function createTransaction(host: RichTextEditorHost): WarRichTextEditorTransaction {
  return host.core.createTransaction();

}

/** Executes dispatch for WarRichTextEditor. */
export function dispatch(host: RichTextEditorHost, tr: WarRichTextEditorTransaction, origin: WarRichTextEditorOrigin = 'api',): boolean {
  return host.core.dispatch(tr, origin);

}
