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
import { hoistInline, textFromHtml } from './rte-editor-constants.js';
import { dispatch } from './rte-editor-commands.js';
import { getValue } from './rte-editor-document.js';
import { applyDomSelection } from './rte-editor-dom-sync.js';
import { getFontPolicy } from './rte-editor-values.js';

/** Executes getSelection for WarRichTextEditor. */
export function getSelection(host: RichTextEditorHost): WarRichTextEditorSelection {
  return host.core.state.selection;

}

/** Executes getSelectionRange for WarRichTextEditor. */
export function getSelectionRange(host: RichTextEditorHost): WarRichTextEditorRange {
  return selRange(host.core.state.selection, host.core.getValue());

}

/** Executes setSelection for WarRichTextEditor. */
export function setSelection(host: RichTextEditorHost, anchor: number | WarRichTextEditorSelection, head?: number,): void {
  if (typeof anchor === 'number')
    host.core.setTextSelection(anchor, head ?? anchor, 'api');
  else host.core.setSelection(anchor, 'api');

}

/** Executes handleEditorSelectNode for WarRichTextEditor. */
export function handleEditorSelectNode(host: RichTextEditorHost, pos: number): boolean {
  return host.core.run('selectNode', pos);

}

/** Executes handleEditorSelectAll for WarRichTextEditor. */
export function handleEditorSelectAll(host: RichTextEditorHost): void {
  host.core.setSelection({ type: 'all' }, 'api');

}

/** Focuses the editor, optionally placing the caret at a position, 'start', 'end' or a node. */
export function focusAt(host: RichTextEditorHost, position?: number | 'start' | 'end' | WarRichTextEditorSelection,): void {
  const internals = getRichTextEditorInternals(host);
  const core = host.core;
  if (position !== undefined) {
    const size = tokensOf(core.getValue()).length;
    if (position === 'start')
      core.setSelection(
        textSel(nearestTextPos(core.getValue(), core.schema, 0, 1) ?? 0),
        'api',
      );
    else if (position === 'end')
      core.setSelection(
        textSel(nearestTextPos(core.getValue(), core.schema, size, -1) ?? 0),
        'api',
      );
    else if (typeof position === 'number')
      core.setTextSelection(position, position, 'api');
    else core.setSelection(position, 'api');
  }
  internals.surface?.focus?.();
  applyDomSelection(host);

}

/** Executes handleEditorFocus for WarRichTextEditor. */
export function handleEditorFocus(host: RichTextEditorHost, options?: FocusOptions): void {
  const internals = getRichTextEditorInternals(host);
  if (host.disabled) return;
  internals.surface?.focus?.(options);

}

/** Executes handleEditorBlur for WarRichTextEditor. */
export function handleEditorBlur(host: RichTextEditorHost): void {
  const internals = getRichTextEditorInternals(host);
  internals.surface?.blur?.();

}

/** Scrolls the selection into view. */
export function scrollToSelection(host: RichTextEditorHost): void {
  const internals = getRichTextEditorInternals(host);
  const surface = internals.surface;
  const core = internals.core;
  if (!surface || !core) return;
  const { head } =
    core.state.selection.type === 'text'
      ? { head: core.state.selection.head! }
      : { head: selRange(core.state.selection, core.getValue()).from };
  const dom = posToDom(internals.map, surface, head);
  const el = dom
    ? dom.node.nodeType === 3
      ? dom.node.parentElement
      : (dom.node as HTMLElement)
    : null;
  el?.scrollIntoView?.({ block: 'nearest' });

}

/** Moves the caret one step; an atom counts as width 1. Returns true when it handled the move. */
export function moveCaret(host: RichTextEditorHost, dir: -1 | 1): boolean {
  const core = host.core;
  const sel = core.state.selection;
  if (sel.type !== 'text' || sel.anchor !== sel.head) {
    if (sel.type === 'node' && host.gapCursor) return core.moveGap(dir);
    if (sel.type === 'node') {
      const { from, to } = selRange(sel, core.getValue());
      core.setSelection(textSel(dir < 0 ? from : to), 'user');
      return true;
    }
    return false;
  }
  const pos = sel.head!;
  const t = tokensOf(core.getValue())[dir < 0 ? pos - 1 : pos];
  if (t?.k === 'l' && core.schema.nodes[t.type]?.isInline) {
    core.setSelection(textSel(pos + dir), 'user');
    return true;
  }
  if (host.gapCursor) return core.moveGap(dir);
  return false;

}

/** Inserts clipboard content as one undoable step; HTML is sanitized and fitted to the schema. */
/** Parses pasted HTML or plain text into raw RichTextNode blocks and stripped-tag names. */
function parsePastedNodes(host: RichTextEditorHost, schema: RichTextSchema, html: string, text: string): { nodes: WarRichTextEditorNode[]; removed: string[] } {
  let nodes: WarRichTextEditorNode[];
  let removed: string[] = [];
  if (html && !host.pasteAsPlainText) {
    const parsed = parseHTML(html, {
      schema,
      stripUnknownMarks: host.stripUnknownMarks,
      ...getFontPolicy(host),
    });
    nodes = parsed.nodes;
    removed = parsed.removed;
  } else {
    const lines = (text || textFromHtml(html)).split(/\r?\n/);
    const block = schema.defaultBlock;
    if (host.plainTextNewlines === 'break' && schema.hasNode('hard_break')) {
      const inline: WarRichTextEditorNode[] = [];
      lines.forEach((l, i) => {
        if (l) inline.push({ type: 'text', text: l });
        if (i < lines.length - 1) inline.push({ type: 'hard_break' });
      });
      nodes = [{ type: block, content: inline }];
    } else
      nodes = lines.map((l) => ({
        type: block,
        content: l ? [{ type: 'text', text: l }] : [],
      }));
  }
  return { nodes, removed };
}

/** Executes paste. */
export function paste(host: RichTextEditorHost, payload: { html?: string; text?: string }, origin: WarRichTextEditorOrigin = 'paste',): boolean {
  const core = host.core;
  const schema = core.schema;
  const html = payload.html ?? '';
  const text = payload.text ?? '';
  let { nodes, removed } = parsePastedNodes(host, schema, html, text);
  if (host.transformPastedContent) nodes = host.transformPastedContent(nodes);
  host.onPaste?.({ html, text, nodes, removed });
  const fitted =
    normalizeDoc(
      schema,
      { type: schema.top, content: hoistInline(nodes, schema) },
      { attrPolicy: host.attrPolicy },
    ).doc.content ?? [];
  const asInline =
    nodes.length > 0 && nodes.every((n) => schema.nodes[n.type]?.isInline);
  const state = core.state;
  const tr = insertFragment(
    state,
    asInline ? [{ type: schema.defaultBlock, content: nodes }] : fitted,
    { asInline },
  );
  if (!tr) return false;
  tr.setMeta('origin', origin).setMeta('newHistoryGroup', true);
  return core.dispatch(tr, origin);

}
