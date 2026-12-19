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

export type Meta = Record<string, unknown>;
/** Keymap entries that toggle the mark of the same name. */
export const MARK_COMMANDS = new Set([
  'bold',
  'italic',
  'underline',
  'strike',
  'code',
  'subscript',
  'superscript',
]);



/** Executes textFromHtml. */
export function textFromHtml(html: string): string {
  const d = new DOMParser().parseFromString(
    `<body>${html}</body>`,
    'text/html',
  );
  return d.body.textContent ?? '';
}
/** Executes hoistInline. */
export function hoistInline(
  nodes: WarRichTextEditorNode[],
  schema: RichTextSchema,
): WarRichTextEditorNode[] {
  return nodes.map((n) =>
    schema.nodes[n.type]?.isInline
      ? { type: schema.defaultBlock, content: [n] }
      : n,
  );
}
