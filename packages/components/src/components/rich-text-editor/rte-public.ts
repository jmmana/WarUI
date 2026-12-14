/** Public type names of the rich text editor (all start with WarRichTextEditor). */
import { type TemplateResult } from 'lit';
import type {
  RichTextAppendTransaction,
  RichTextBookmark,
  RichTextChangeEvent,
  RichTextNormalizer,
  RichTextRejection,
  RichTextTransactionFilter,
  RichTextTrackedPosition,
} from './rte-core.js';
import type { RichTextMarkState, RichTextCommandMap } from './rte-commands.js';
import type {
  RichTextFontOption,
  RichTextMarkOptions,
  RichTextPaletteEntry,
  RichTextPlatform,
} from './rte-marks.js';
import type {
  RichTextNormalizationReport,
  RichTextAttrIssue,
  RichTextAttrPolicy,
} from './rte-doc.js';
import type {
  RichTextMark,
  RichTextNode,
  RichTextSchema,
  RichTextSchemaSpec,
} from './rte-schema.js';
import type {
  RichTextMapping,
  RichTextOrigin,
  RichTextSelection,
  RichTextState,
  RichTextStep,
  RichTextStepJSON,
  RichTextTransaction,
} from './rte-state.js';
import type {
  RichTextEnvelope,
  RichTextLossyReport,
  RichTextMigration,
  RichTextMigrationReport,
} from './rte-serialize.js';

export type WarRichTextEditorTemplateResult = TemplateResult;
export type WarRichTextEditorNode = RichTextNode;
export type WarRichTextEditorMark = RichTextMark;
export type WarRichTextEditorSchema = RichTextSchema;
export type WarRichTextEditorSchemaSpec = RichTextSchemaSpec;
export type WarRichTextEditorSelection = RichTextSelection;
export type WarRichTextEditorState = RichTextState;
export type WarRichTextEditorTransaction = RichTextTransaction;
export type WarRichTextEditorStep = RichTextStep;
export type WarRichTextEditorStepJSON = RichTextStepJSON;
export type WarRichTextEditorMapping = RichTextMapping;
export type WarRichTextEditorOrigin = RichTextOrigin;
export type WarRichTextEditorChange = RichTextChangeEvent;
export type WarRichTextEditorNormalizer = RichTextNormalizer;
export type WarRichTextEditorNormalizationReport = RichTextNormalizationReport;
export type WarRichTextEditorAttrIssue = RichTextAttrIssue;
export type WarRichTextEditorAttrPolicy = RichTextAttrPolicy;
export type WarRichTextEditorRejection = RichTextRejection;
export type WarRichTextEditorFilter = RichTextTransactionFilter;
export type WarRichTextEditorAppendTransaction = RichTextAppendTransaction;
export type WarRichTextEditorBookmark = RichTextBookmark;
export type WarRichTextEditorTrackedPosition = RichTextTrackedPosition;
export type WarRichTextEditorMarkState = RichTextMarkState;
export type WarRichTextEditorMarkOptions = RichTextMarkOptions;
export type WarRichTextEditorFontOption = RichTextFontOption;
export type WarRichTextEditorPaletteEntry = RichTextPaletteEntry;
export type WarRichTextEditorPlatform = RichTextPlatform;
export type WarRichTextEditorCommands = RichTextCommandMap;
export type WarRichTextEditorEnvelope = RichTextEnvelope;
export type WarRichTextEditorLossyReport = RichTextLossyReport;
export type WarRichTextEditorMigration = RichTextMigration;
export type WarRichTextEditorMigrationReport = RichTextMigrationReport;
export interface WarRichTextEditorMarkStateEntry {
  state: 'active' | 'inactive' | 'mixed';
  /** Attributes of the mark when it is active and `markStateAttributes` is on. */
  attrs?: Record<string, unknown>;
}
export type WarRichTextEditorMarkStates = Record<
  string,
  WarRichTextEditorMarkStateEntry
>;
export interface WarRichTextEditorRange {
  from: number;
  to: number;
}
export interface WarRichTextEditorCommandResult {
  ok: boolean;
}
