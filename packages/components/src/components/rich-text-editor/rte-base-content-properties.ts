import { RichTextEditorBaseApi } from './rte-base-api.js';
import { type PropertyDeclarations } from 'lit';
import type { WarRichTextEditorAppendTransaction, WarRichTextEditorAttrPolicy, WarRichTextEditorCommands, WarRichTextEditorFilter, WarRichTextEditorNode, WarRichTextEditorNormalizer, WarRichTextEditorSchema, WarRichTextEditorSchemaSpec } from './rte-public.js';
import './rte-editor-document.js';

/** Propiedades reactivas de valor, esquema, modo editable, historial, normalizadores y formularios de `WarRichTextEditor`. */
export class RichTextEditorBaseContentProperties extends RichTextEditorBaseApi {
  static override properties: PropertyDeclarations = {
    answerWait: { attribute: false },
    value: { attribute: false },
    defaultValue: { attribute: false },
    placeholder: { reflect: true },
    autoFocus: { type: Boolean, attribute: 'auto-focus' },
    editable: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'read-only', reflect: true },
    disabled: { type: Boolean, reflect: true },
    allowApiChangesWhenReadOnly: {
      type: Boolean,
      attribute: 'allow-api-changes-when-read-only',
    },
    schema: { attribute: false },
    normalizeOnLoad: { type: Boolean, attribute: 'normalize-on-load' },
    strictMode: { type: Boolean, attribute: 'strict-mode' },
    attrPolicy: { attribute: 'attr-policy' },
    historyDepth: { type: Number, attribute: 'history-depth' },
    groupDelay: { type: Number, attribute: 'group-delay' },
    clearHistoryOnExternal: {
      type: Boolean,
      attribute: 'clear-history-on-external',
    },
    maxLength: { type: Number, attribute: 'max-length' },
    filterTransaction: { attribute: false },
    appendTransaction: { attribute: false },
    normalizers: { attribute: false },
    commands: { attribute: false },
    deferDuringComposition: {
      type: Boolean,
      attribute: 'defer-during-composition',
    },
    changeDebounce: { type: Number, attribute: 'change-debounce' },
    coalesceChanges: { type: Boolean, attribute: 'coalesce-changes' },
    atomBackspace: { attribute: 'atom-backspace' },
    gapCursor: { type: Boolean, attribute: 'gap-cursor' },
    label: {},
    labelledBy: { attribute: 'labelled-by' },
    name: { reflect: true },
    required: { type: Boolean, reflect: true },
    schemaVersion: { type: Number, attribute: 'schema-version' },
  };

  /** Milliseconds a controlled editor waits for the app to answer a change; 0 puts `value` back at once. */
  declare answerWait: number;

  /** Controlled document. When set, the host owns the content and receives changes through onValueChange. */
  declare value: WarRichTextEditorNode | string | undefined;

  /** Initial document, read once per mount. */
  declare defaultValue: WarRichTextEditorNode | string | undefined;

  declare placeholder: string;

  declare autoFocus: boolean;

  declare editable: boolean;

  declare readOnly: boolean;

  declare disabled: boolean;

  declare allowApiChangesWhenReadOnly: boolean;

  /** The schema object, a schema spec, or the preset name 'full', 'minimal' or 'headline'. */
  declare schema:
    | WarRichTextEditorSchema
    | WarRichTextEditorSchemaSpec
    | 'full'
    | 'minimal'
    | 'headline'
    | undefined;

  declare normalizeOnLoad: boolean;

  declare strictMode: boolean;

  declare attrPolicy: WarRichTextEditorAttrPolicy;

  declare historyDepth: number;

  declare groupDelay: number;

  declare clearHistoryOnExternal: boolean;

  declare maxLength: number | undefined;

  declare filterTransaction:
    WarRichTextEditorFilter | WarRichTextEditorFilter[] | undefined;

  declare appendTransaction:
    | WarRichTextEditorAppendTransaction
    | WarRichTextEditorAppendTransaction[]
    | undefined;

  declare normalizers: WarRichTextEditorNormalizer[] | undefined;

  declare commands: WarRichTextEditorCommands | undefined;

  declare deferDuringComposition: boolean;

  declare changeDebounce: number;

  declare coalesceChanges: boolean;

  declare atomBackspace: 'select' | 'delete';

  declare gapCursor: boolean;

  declare label: string;

  declare labelledBy: string;

  declare name: string;

  declare required: boolean;

  declare schemaVersion: number | undefined;

  constructor() {
    super();
    this.value = undefined;
    this.answerWait = 0;
    this.defaultValue = undefined;
    this.placeholder = '';
    this.autoFocus = false;
    this.editable = true;
    this.readOnly = false;
    this.disabled = false;
    this.allowApiChangesWhenReadOnly = false;
    this.schema = undefined;
    this.normalizeOnLoad = true;
    this.strictMode = false;
    this.attrPolicy = 'coerce';
    this.historyDepth = 100;
    this.groupDelay = 500;
    this.clearHistoryOnExternal = true;
    this.deferDuringComposition = true;
    this.changeDebounce = 0;
    this.coalesceChanges = true;
    this.atomBackspace = 'delete';
    this.gapCursor = false;
    this.label = '';
    this.labelledBy = '';
    this.name = '';
    this.required = false;
  }
}
