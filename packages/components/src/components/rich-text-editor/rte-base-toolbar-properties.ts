import { RichTextEditorBaseContentProperties } from './rte-base-content-properties.js';
import { html, type PropertyDeclarations } from 'lit';
import type { WarRichTextEditorAttrIssue, WarRichTextEditorChange, WarRichTextEditorLossyReport, WarRichTextEditorMarkOptions, WarRichTextEditorPlatform, WarRichTextEditorMigration, WarRichTextEditorMigrationReport, WarRichTextEditorNode, WarRichTextEditorNormalizationReport, WarRichTextEditorOrigin, WarRichTextEditorRejection, WarRichTextEditorSelection, WarRichTextEditorState, WarRichTextEditorTransaction } from './rte-public.js';
import { paste } from './rte-editor-selection.js';

/** Propiedades reactivas de barra de herramientas, keymap, opciones de marcas, pegado y callbacks de `WarRichTextEditor`. */
export class RichTextEditorBaseToolbarProperties extends RichTextEditorBaseContentProperties {
  static override properties: PropertyDeclarations = {
    migrations: { attribute: false },
    failOnMissingMigration: {
      type: Boolean,
      attribute: 'fail-on-missing-migration',
    },
    keepStoredMarks: { type: Boolean, attribute: 'keep-stored-marks' },
    markStateDebounce: { type: Number, attribute: 'mark-state-debounce' },
    markStateAttributes: { type: Boolean, attribute: 'mark-state-attributes' },
    toolbar: { attribute: false },
    keymap: { attribute: false },
    markOptions: { attribute: false },
    platform: {},
    pasteAsPlainText: { type: Boolean, attribute: 'paste-as-plain-text' },
    stripUnknownMarks: { type: Boolean, attribute: 'strip-unknown-marks' },
    plainTextNewlines: { attribute: 'plain-text-newlines' },
    transformPastedContent: { attribute: false },
    onPaste: { attribute: false },
    onReady: { attribute: false },
    onValueChange: { attribute: false },
    onTransaction: { attribute: false },
    onSelectionChange: { attribute: false },
    onNormalize: { attribute: false },
    onTransactionRejected: { attribute: false },
    onEditableChange: { attribute: false },
    onCompositionStart: { attribute: false },
    onCompositionEnd: { attribute: false },
    onAttributeError: { attribute: false },
    onMigrate: { attribute: false },
    onLossyConversion: { attribute: false },
    onEditorError: { attribute: false },
    onMarkRejected: { attribute: false },
    onMarkAdjusted: { attribute: false },
    onMarkStateChange: { attribute: false },
  };

  declare migrations: Record<number, WarRichTextEditorMigration> | undefined;

  declare failOnMissingMigration: boolean;

  /** Keep marks toggled at a caret when the caret moves, instead of discarding them. */
  declare keepStoredMarks: boolean;

  /** Milliseconds to wait before reporting a mark state change (0 reports at once). */
  declare markStateDebounce: number;

  /** Include the attributes of active marks in the reported state. */
  declare markStateAttributes: boolean;

  /** Toolbar items in order, for example `['bold', 'italic']`. Omit it for no toolbar. */
  declare toolbar: string[] | undefined;

  /** Shortcut overrides per command, such as `{ strike: 'Mod-Shift-s' }`. Use false to disable a binding. */
  declare keymap: Record<string, string | false> | undefined;

  /** Per-mark options such as the HTML tag used when serializing. */
  declare markOptions: WarRichTextEditorMarkOptions | undefined;

  /** Platform used to resolve the Mod key; detected from the browser when omitted. */
  declare platform: WarRichTextEditorPlatform | undefined;

  declare pasteAsPlainText: boolean;

  declare stripUnknownMarks: boolean;

  declare plainTextNewlines: 'paragraph' | 'break';

  declare transformPastedContent:
    ((nodes: WarRichTextEditorNode[]) => WarRichTextEditorNode[]) | undefined;

  declare onPaste:
    | ((detail: {
        html: string;
        text: string;
        nodes: WarRichTextEditorNode[];
        removed: string[];
      }) => void)
    | undefined;

  declare onReady: (() => void) | undefined;

  declare onValueChange:
    | ((value: WarRichTextEditorNode, meta: WarRichTextEditorChange) => void)
    | undefined;

  declare onTransaction:
    | ((detail: {
        transaction: WarRichTextEditorTransaction;
        state: WarRichTextEditorState;
        origin: WarRichTextEditorOrigin;
      }) => void)
    | undefined;

  declare onSelectionChange:
    | ((detail: {
        selection: WarRichTextEditorSelection;
        origin: WarRichTextEditorOrigin;
      }) => void)
    | undefined;

  declare onNormalize:
    | ((detail: {
        report: WarRichTextEditorNormalizationReport;
        origin: string;
      }) => void)
    | undefined;

  declare onTransactionRejected:
    ((detail: WarRichTextEditorRejection) => void) | undefined;

  declare onEditableChange:
    | ((detail: {
        editable: boolean;
        readOnly: boolean;
        disabled: boolean;
      }) => void)
    | undefined;

  declare onCompositionStart: (() => void) | undefined;

  declare onCompositionEnd: (() => void) | undefined;

  declare onAttributeError:
    ((issue: WarRichTextEditorAttrIssue) => void) | undefined;

  declare onMigrate:
    ((report: WarRichTextEditorMigrationReport) => void) | undefined;

  declare onLossyConversion:
    ((report: WarRichTextEditorLossyReport) => void) | undefined;

  declare onEditorError: ((detail: Record<string, unknown>) => void) | undefined;

  /** Called when a mark change is refused, with the mark, value and reason. */
  declare onMarkRejected: ((detail: Record<string, unknown>) => void) | undefined;

  /** Called when a typed value was limited to the allowed range. */
  declare onMarkAdjusted: ((detail: Record<string, unknown>) => void) | undefined;

  /** Called when the active state of any mark changes at the caret or selection. */
  declare onMarkStateChange: ((detail: Record<string, unknown>) => void) | undefined;

  constructor() {
    super();
    this.failOnMissingMigration = false;
    this.keepStoredMarks = false;
    this.markStateDebounce = 0;
    this.markStateAttributes = false;
    this.toolbar = undefined;
    this.keymap = undefined;
    this.markOptions = undefined;
    this.platform = undefined;
    this.pasteAsPlainText = false;
    this.stripUnknownMarks = true;
    this.plainTextNewlines = 'paragraph';
    this.onMarkRejected = undefined;
    this.onMarkAdjusted = undefined;
    this.onMarkStateChange = undefined;
  }
}
