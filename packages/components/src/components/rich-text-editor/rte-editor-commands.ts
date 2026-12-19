import {
  html,
  nothing,
  type PropertyDeclarations,
  type PropertyValues,
} from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import {
  activeMarks,
  blockingMark,
  insertFragment,
  isMarkActive,
  markValues,
} from './rte-commands.js';
import {
  RichTextCore,
  RichTextLoadError,
  parseContent,
  type RichTextCoreOptions,
} from './rte-core.js';
import {
  docEquals,
  docHash,
  normalizeDoc,
  resolveAttrs,
  textContent,
  tokensOf,
} from './rte-doc.js';
import {
  fromHTML,
  fromJSON,
  fromMarkdown,
  migrateDocument,
  parseHTML,
  toEnvelope,
  toHTML,
  toJSONString,
  toMarkdown,
} from './rte-serialize.js';
import {
  attrStr,
  createSchema,
  richTextFullSpec,
  richTextHeadlineSpec,
  richTextMinimalSpec,
  richTextSchema,
  type RichTextSchema,
} from './rte-schema.js';
import {
  nearestTextPos,
  selRange,
  textSel,
  type RichTextSelection,
} from './rte-state.js';
import {
  bindingMatches,
  detectPlatform,
  resolveKeymap,
  resolveTags,
  richTextToolbarLabels,
  normalizeColor,
  parseSize,
  richTextDefaultSizes,
  type RichTextSizeConfig,
  richTextDefaultFonts,
  richTextDefaultHighlightPalette,
  richTextDefaultTextPalette,
  richTextValueAttr,
  type RichTextPaletteEntry,
} from './rte-marks.js';
import type { ToolbarContext } from './features/toolbar.js';
import { richTextStyles } from './rte-styles.js';
import {
  domToPos,
  posToDom,
  renderInto,
  type RichTextViewMap,
} from './rte-view.js';
import type {
  WarRichTextEditorAppendTransaction,
  WarRichTextEditorAttrIssue,
  WarRichTextEditorAttrPolicy,
  WarRichTextEditorBookmark,
  WarRichTextEditorChange,
  WarRichTextEditorCommands,
  WarRichTextEditorEnvelope,
  WarRichTextEditorFilter,
  WarRichTextEditorLossyReport,
  WarRichTextEditorMarkOptions,
  WarRichTextEditorMarkStates,
  WarRichTextEditorMarkState,
  WarRichTextEditorPlatform,
  WarRichTextEditorMigration,
  WarRichTextEditorMigrationReport,
  WarRichTextEditorMark,
  WarRichTextEditorNode,
  WarRichTextEditorNormalizationReport,
  WarRichTextEditorNormalizer,
  WarRichTextEditorOrigin,
  WarRichTextEditorRange,
  WarRichTextEditorRejection,
  WarRichTextEditorSchema,
  WarRichTextEditorSchemaSpec,
  WarRichTextEditorSelection,
  WarRichTextEditorState,
  WarRichTextEditorTemplateResult,
  WarRichTextEditorTrackedPosition,
  WarRichTextEditorTransaction,
} from './rte-public.js';
import { defineFeatures } from '../../base/features.js';

import type { WarRichTextEditor } from './war-rich-text-editor.js';
import { type RichTextEditorHost } from './rte-editor-host.js';
import { getRichTextEditorInternals } from './rte-editor-internals.js';
import { getValue } from './rte-editor-document.js';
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
