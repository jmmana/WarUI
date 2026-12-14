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
  ariaShortcut,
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

type Meta = Record<string, unknown>;
/** Keymap entries that toggle the mark of the same name. */
const MARK_COMMANDS = new Set([
  'bold',
  'italic',
  'underline',
  'strike',
  'code',
  'subscript',
  'superscript',
]);

/**
 * A schema-driven rich text editor with an immutable document model,
 * deterministic transactions, history and lossless serialization.
 *
 * @tag war-rich-text-editor
 * @fires {CustomEvent} war-ready - The editor mounted.
 * @fires {CustomEvent} war-change - The document changed; detail has value, origin and changed ranges.
 * @fires {CustomEvent} war-selectionchange - The selection moved or the document changed.
 * @fires {CustomEvent} war-transaction - A transaction was applied.
 * @fires {CustomEvent} war-transactionrejected - A transaction was rejected; detail has the reason.
 * @fires {CustomEvent} war-normalize - A repair was applied to the document.
 * @fires {CustomEvent} war-editablechange - The editable, read-only or disabled mode changed.
 * @fires {CustomEvent} war-compositionstart - An IME composition started.
 * @fires {CustomEvent} war-compositionend - An IME composition ended.
 * @fires {CustomEvent} war-attributeerror - A node attribute was invalid.
 * @fires {CustomEvent} war-error - The editor could not load or apply something.
 * @fires {CustomEvent} war-markstatechange - The active state of a mark changed; detail has the state of every mark.
 * @fires {CustomEvent} war-markadjusted - A typed value was limited to the allowed range; detail has the mark, requested and applied value.
 * @fires {CustomEvent} war-markrejected - A mark change was refused; detail has the mark, value and reason.
 * @csspart frame - The bordered frame.
 * @csspart surface - The editable surface.
 */
export class WarRichTextEditor extends WarElement {
  static formAssociated = true;
  static override styles = [WarElement.styles, ...richTextStyles];
  static override properties: PropertyDeclarations = {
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
  declare migrations: Record<number, WarRichTextEditorMigration> | undefined;
  declare failOnMissingMigration: boolean;
  /** Milliseconds to wait before reporting a mark state change (0 reports at once). */
  declare markStateDebounce: number;
  /** Include the attributes of active marks in the reported state. */
  declare markStateAttributes: boolean;
  /** Keep marks toggled at a caret when the caret moves, instead of discarding them. */
  declare keepStoredMarks: boolean;
  /** Toolbar items in order, for example `['bold', 'italic']`. Omit it for no toolbar. */
  declare toolbar: string[] | undefined;
  /** Shortcut overrides per command, such as `{ strike: 'Mod-Shift-s' }`. Use false to disable a binding. */
  declare keymap: Record<string, string | false> | undefined;
  /** Per-mark options such as the HTML tag used when serializing. */
  declare markOptions: WarRichTextEditorMarkOptions | undefined;
  /** Called when the active state of any mark changes at the caret or selection. */
  declare onMarkStateChange: ((detail: Record<string, unknown>) => void) | undefined;
  /** Called when a typed value was limited to the allowed range. */
  declare onMarkAdjusted: ((detail: Record<string, unknown>) => void) | undefined;
  /** Called when a mark change is refused, with the mark, value and reason. */
  declare onMarkRejected: ((detail: Record<string, unknown>) => void) | undefined;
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

  readonly internals: ElementInternals | undefined;
  #core: RichTextCore | undefined;
  #unsubscribe: (() => void)[] = [];
  #map: RichTextViewMap = new WeakMap();
  #surface: HTMLElement | null = null;
  #ready = false;
  #syncing = false;
  #lastLoadError: unknown;
  #compositionSel: RichTextSelection | undefined;
  #compositionMarks: WarRichTextEditorMark[] | null = null;
  #listenersOn = false;
  #announce = '';

  constructor() {
    super();
    this.internals =
      typeof this.attachInternals === 'function'
        ? this.attachInternals()
        : undefined;
    this.value = undefined;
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
    this.failOnMissingMigration = false;
    this.keepStoredMarks = false;
    this.markStateDebounce = 0;
    this.markStateAttributes = false;
    this.toolbar = undefined;
    this.keymap = undefined;
    this.markOptions = undefined;
    this.platform = undefined;
    this.onMarkRejected = undefined;
    this.onMarkAdjusted = undefined;
    this.onMarkStateChange = undefined;
    this.pasteAsPlainText = false;
    this.stripUnknownMarks = true;
    this.plainTextNewlines = 'paragraph';
  }

  /** The keymap in force: defaults, host overrides, and marks whose shortcut is turned off removed. */
  get effectiveKeymap(): Record<string, string> {
    const map = resolveKeymap(this.keymap);
    for (const [mark, o] of Object.entries(this.markOptions ?? {}))
      if (o.shortcut === false) delete map[mark];
    return map;
  }
  #toolbarSig = '';
  #codeExcludes = true;
  #builtExcludes = true;
  #syncToolbar(): void {
    if (!this.toolbar?.length || !this.#core) return;
    const sig = this.toolbar
      .map((n) =>
        richTextValueAttr[n]
          ? `${this.#valueState(n).current}|${this.#valueState(n).mixed}`
          : n === 'highlight'
            ? `${this.isMarkActive(n)}${this.#highlightColor()}`
            : MARK_COMMANDS.has(n)
              ? `${this.isMarkActive(n)}${blockingMark(this.core.state, n) ?? ''}`
              : n,
      )
      .join(',');
    if (sig === this.#toolbarSig) return;
    this.#toolbarSig = sig;
    this.requestUpdate();
  }
  #lastHighlight = '';
  #highlightColor(): string {
    const m = activeMarks(this.core.state).find((x) => x.type === 'highlight');
    return attrStr(m?.attrs?.['color']);
  }
  #highlightConfig(): {
    palette: readonly RichTextPaletteEntry[];
    multicolor: boolean;
  } {
    const o = this.markOptions?.['highlight'];
    return {
      palette: o?.palette?.length ? o.palette : richTextDefaultHighlightPalette,
      multicolor: o?.multicolor !== false,
    };
  }
  /** Applies a highlight color, or removes the highlight when `color` is null. */
  #setHighlight(color: string | null): void {
    const { multicolor } = this.#highlightConfig();
    if (color === null) this.core.runAsUser('unsetMark', 'highlight');
    else if (multicolor) {
      this.#lastHighlight = color;
      this.core.runAsUser('setMark', 'highlight', { color });
    } else this.core.runAsUser('setMark', 'highlight');
    this.#surface?.focus();
  }
  #renderHighlight(editable: boolean): WarRichTextEditorTemplateResult {
    const { palette, multicolor } = this.#highlightConfig();
    const state = this.isMarkActive('highlight');
    const current = this.#highlightColor();
    const last = this.#lastHighlight || palette[0]?.color || '';
    return html`<span class="split" part="toolbar-split">
      <button
        type="button"
        part="toolbar-button"
        data-command="highlight"
        aria-label="Highlight"
        aria-pressed=${state === 'all' ? 'true' : state === 'some' ? 'mixed' : 'false'}
        ?disabled=${!editable}
        @mousedown=${(e: Event) => e.preventDefault()}
        @click=${() =>
          this.#setHighlight(
            this.isMarkActive('highlight') === 'all' ? null : last,
          )}
      >
        Highlight
      </button>
      ${
        multicolor
          ? html`<select
              part="toolbar-select"
              data-command="highlight-color"
              aria-label="Highlight color"
              ?disabled=${!editable}
              @change=${(e: Event) => {
                const v = (e.target as HTMLSelectElement).value;
                this.#setHighlight(v === '' ? null : v);
              }}
            >
              <option value="" ?selected=${state === 'none'}>
                No highlight
              </option>
              ${palette.map(
                (p) =>
                  html`<option
                    value=${p.color}
                    ?selected=${state !== 'none' && p.color === current}
                  >
                    ${p.name}
                  </option>`,
              )}
            </select>`
          : nothing
      }
    </span>`;
  }
  #fontPolicy(): { fontStacks: string[]; fontPolicy: 'strip' | 'map' } {
    return {
      fontStacks: this.#valueEntries('fontFamily').map((e) => e.value),
      fontPolicy: this.markOptions?.['fontFamily']?.pastePolicy ?? 'strip',
    };
  }
  #sizeConfig(): RichTextSizeConfig {
    const o = this.markOptions?.['fontSize'];
    const presets = o?.presets?.length ? o.presets : richTextDefaultSizes;
    return {
      unit: o?.unit ?? 'px',
      presets,
      min: o?.min ?? Math.min(8, ...presets),
      max: o?.max ?? Math.max(96, ...presets),
      base: o?.baseSize ?? 16,
    };
  }
  /** Moves every selected run to the next larger preset, each from its own size. */
  increaseFontSize(): boolean {
    return this.core.run('stepFontSize', 1, this.#sizeConfig());
  }
  /** Moves every selected run to the next smaller preset, each from its own size. */
  decreaseFontSize(): boolean {
    return this.core.run('stepFontSize', -1, this.#sizeConfig());
  }
  /** Applies a typed or preset size, clamped to the configured range. */
  #applySize(raw: string, user = true): boolean {
    this.#valueMessage = '';
    const c = this.#sizeConfig();
    const text = raw.trim();
    if (text === '') {
      const ok = this.core.runAsUser('unsetMark', 'fontSize');
      this.requestUpdate();
      return ok;
    }
    const n = /^\d+(\.\d{1,2})?$/.test(text)
      ? Number(text)
      : parseSize(text, c.unit);
    if (n === null || !Number.isFinite(n) || n <= 0) {
      this.#valueMessage = 'Invalid value for font size';
      this.#fire(
        'markrejected',
        { mark: 'fontSize', value: raw, reason: 'invalid' },
        'onMarkRejected',
      );
      this.requestUpdate();
      return false;
    }
    const size = Math.min(c.max, Math.max(c.min, n));
    if (size !== n) {
      this.#valueMessage = `Size limited to ${size}${c.unit} (allowed ${c.min} to ${c.max})`;
      this.#fire(
        'markadjusted',
        { mark: 'fontSize', requested: n, applied: size },
        'onMarkAdjusted',
      );
    }
    const attrs = { size: `${size}${c.unit}` };
    const ok = user
      ? this.core.runAsUser('setMark', 'fontSize', attrs)
      : this.core.run('setMark', 'fontSize', attrs);
    this.requestUpdate();
    return ok;
  }
  #renderSize(editable: boolean): WarRichTextEditorTemplateResult {
    const c = this.#sizeConfig();
    const st = this.#valueState('fontSize');
    const allowCustom = this.markOptions?.['fontSize']?.allowCustom !== false;
    const step = (dir: 1 | -1) => (): void => {
      this.core.runAsUser('stepFontSize', dir, c);
      this.#surface?.focus();
    };
    return html`<span class="split" part="toolbar-split">
      <button
        type="button"
        part="toolbar-button"
        data-command="decreaseFontSize"
        aria-label="Decrease font size"
        ?disabled=${!editable}
        @mousedown=${(e: Event) => e.preventDefault()}
        @click=${step(-1)}
      >
        A-
      </button>
      <select
        part="toolbar-select"
        data-command="fontSize"
        aria-label="Font size"
        data-current=${st.current || nothing}
        ?disabled=${!editable}
        @change=${(e: Event) => {
          const v = (e.target as HTMLSelectElement).value;
          if (v !== '__mixed') this.#applySize(v);
          this.#surface?.focus();
        }}
      >
        <option value="" ?selected=${!st.has && !st.mixed}>Default</option>
        ${
          st.mixed
            ? html`<option value="__mixed" selected disabled>Mixed</option>`
            : nothing
        }
        ${[...c.presets]
          .sort((a, b) => a - b)
          .map((p) => {
            const v = `${p}${c.unit}`;
            return html`<option
              value=${v}
              ?selected=${!st.mixed && st.current === v}
            >
              ${p}
            </option>`;
          })}
      </select>
      ${
        allowCustom
          ? html`<input
              type="text"
              inputmode="decimal"
              part="toolbar-input"
              data-command="fontSize-custom"
              aria-label="Custom font size"
              ?disabled=${!editable}
              @change=${(e: Event) => {
                const input = e.target as HTMLInputElement;
                if (this.#applySize(input.value)) input.value = '';
              }}
            />`
          : nothing
      }
      <button
        type="button"
        part="toolbar-button"
        data-command="increaseFontSize"
        aria-label="Increase font size"
        ?disabled=${!editable}
        @mousedown=${(e: Event) => e.preventDefault()}
        @click=${step(1)}
      >
        A+
      </button>
      <span class="message" role="alert">${this.#valueMessage}</span>
    </span>`;
  }
  #valueMessage = '';
  #valueEntries(mark: string): { label: string; value: string }[] {
    const o = this.markOptions?.[mark];
    if (mark === 'fontFamily')
      return (o?.options?.length ? o.options : richTextDefaultFonts).map(
        (f) => ({ label: f.label, value: f.stack }),
      );
    const palette = o?.palette?.length ? o.palette : richTextDefaultTextPalette;
    return palette.map((p) => ({ label: p.name, value: p.color }));
  }
  #valueState(mark: string): {
    current: string;
    mixed: boolean;
    has: boolean;
  } {
    const { values, uncovered } = markValues(
      this.core.state,
      mark,
      richTextValueAttr[mark]!,
    );
    return {
      current: values.length === 1 ? values[0]! : '',
      mixed: values.length > 1 || (values.length === 1 && uncovered),
      has: values.length > 0,
    };
  }
  /** Normalizes the value of a value mark; null when it is not acceptable. */
  #normalizeValue(mark: string, value: string): string | null {
    if (mark === 'textColor' || mark === 'backgroundColor')
      return normalizeColor(
        value,
        this.markOptions?.[mark]?.valueFormat ?? 'hex',
      );
    if (mark === 'fontFamily')
      return this.#valueEntries(mark).some((e) => e.value === value)
        ? value
        : null;
    return value;
  }
  /** Applies a value mark (a color, a font family or a size) after validating the value. */
  #applyValue(mark: string, raw: string | null): boolean {
    this.#valueMessage = '';
    if (raw === null || raw === '') {
      const ok = this.core.runAsUser('unsetMark', mark);
      this.requestUpdate();
      return ok;
    }
    const value = this.#normalizeValue(mark, raw);
    if (value === null) {
      this.#valueMessage = `Invalid value for ${(richTextToolbarLabels[mark] ?? mark).toLowerCase()}`;
      this.#fire(
        'markrejected',
        { mark, value: raw, reason: 'invalid' },
        'onMarkRejected',
      );
      this.requestUpdate();
      return false;
    }
    const ok = this.core.runAsUser('setMark', mark, {
      [richTextValueAttr[mark]!]: value,
    });
    this.requestUpdate();
    return ok;
  }
  #renderValue(
    mark: string,
    editable: boolean,
  ): WarRichTextEditorTemplateResult {
    const label = richTextToolbarLabels[mark] ?? mark;
    const entries = this.#valueEntries(mark);
    const st = this.#valueState(mark);
    const custom =
      (mark === 'textColor' || mark === 'backgroundColor') &&
      this.markOptions?.[mark]?.allowCustom === true;
    const known = entries.some((e) => e.value === st.current);
    return html`<span class="split" part="toolbar-split">
      <select
        part="toolbar-select"
        data-command=${mark}
        aria-label=${label}
        data-current=${st.current || nothing}
        ?disabled=${!editable}
        @change=${(e: Event) => {
          const v = (e.target as HTMLSelectElement).value;
          if (v !== '__mixed') this.#applyValue(mark, v);
          this.#surface?.focus();
        }}
      >
        <option value="" ?selected=${!st.has && !st.mixed}>
          ${mark === 'fontFamily' ? 'Default' : 'Default color'}
        </option>
        ${
          st.mixed
            ? html`<option value="__mixed" selected disabled>Mixed</option>`
            : nothing
        }
        ${
          st.has && !st.mixed && !known
            ? html`<option value=${st.current} selected>${st.current}</option>`
            : nothing
        }
        ${entries.map(
          (en) =>
            html`<option
              value=${en.value}
              ?selected=${!st.mixed && st.current === en.value}
            >
              ${en.label}
            </option>`,
        )}
      </select>
      ${
        custom
          ? html`<input
              type="text"
              part="toolbar-input"
              data-command=${`${mark}-custom`}
              aria-label=${`Custom ${label.toLowerCase()}`}
              ?disabled=${!editable}
              @change=${(e: Event) => {
                const input = e.target as HTMLInputElement;
                if (this.#applyValue(mark, input.value)) input.value = '';
              }}
            />`
          : nothing
      }
      <span class="message" role="alert">${this.#valueMessage}</span>
    </span>`;
  }
  #renderToolbar(): WarRichTextEditorTemplateResult | typeof nothing {
    const items = this.toolbar;
    if (!items?.length) return nothing;
    const platform = this.platform ?? detectPlatform();
    const keymap = this.effectiveKeymap;
    const editable = this.core.editable;
    return html`<div
      class="toolbar"
      part="toolbar"
      role="toolbar"
      aria-label="Formatting"
    >
      ${items.map((name) => {
        if (name === 'highlight') return this.#renderHighlight(editable);
        if (name === 'fontSize') return this.#renderSize(editable);
        if (richTextValueAttr[name]) return this.#renderValue(name, editable);
        const isMark = MARK_COMMANDS.has(name);
        const state = isMark ? this.isMarkActive(name) : 'none';
        const binding = keymap[name];
        const blocker = isMark ? blockingMark(this.core.state, name) : null;
        return html`<button
          type="button"
          part="toolbar-button"
          data-command=${name}
          aria-label=${richTextToolbarLabels[name] ?? name}
          aria-pressed=${
            isMark
              ? state === 'all'
                ? 'true'
                : state === 'some'
                  ? 'mixed'
                  : 'false'
              : nothing
          }
          aria-keyshortcuts=${binding ? ariaShortcut(binding, platform) : nothing}
          ?disabled=${!editable}
          aria-disabled=${blocker ? 'true' : nothing}
          title=${
            blocker
              ? `Not available inside ${richTextToolbarLabels[blocker]?.toLowerCase() ?? blocker}`
              : nothing
          }
          @mousedown=${(e: Event) => e.preventDefault()}
          @click=${() => this.#onToolbar(name)}
        >
          ${richTextToolbarLabels[name] ?? name}
        </button>`;
      })}
    </div>`;
  }
  /** Runs a keymap or toolbar command as the user. */
  #runCommand(name: string): void {
    if (MARK_COMMANDS.has(name)) this.core.runAsUser('toggleMark', name);
    else if (name === 'clearFormatting')
      this.core.runAsUser('clearFormatting', this.#preserved());
    else this.core.runAsUser(name);
  }
  #preserved(): string[] {
    return [...(this.markOptions?.['clearFormatting']?.preserve ?? [])];
  }
  /** Removes all inline marks except the preserved ones, from the selection or a range. */
  clearFormatting(range?: WarRichTextEditorRange): boolean {
    return this.core.run('clearFormatting', this.#preserved(), range);
  }
  #onToolbar(name: string): void {
    this.#runCommand(name);
    this.#surface?.focus();
  }

  // ---- schema and core -------------------------------------------------------
  get resolvedSchema(): RichTextSchema {
    const s = this.schema;
    if (!s || s === 'full')
      return this.markOptions?.code?.excludes === false
        ? createSchema({
            ...richTextFullSpec,
            marks: { ...richTextFullSpec.marks, code: {} },
          })
        : richTextSchema;
    if (s === 'minimal') return createSchema(richTextMinimalSpec);
    if (s === 'headline') return createSchema(richTextHeadlineSpec);
    if ('nodes' in (s as object) && !('createDefault' in (s as object)))
      return createSchema(s as WarRichTextEditorSchemaSpec);
    return s as RichTextSchema;
  }
  #coreOptions(value: unknown): RichTextCoreOptions {
    return {
      schema: this.#schemaCache,
      value,
      normalizeOnLoad: this.normalizeOnLoad,
      strictMode: this.strictMode,
      attrPolicy: this.attrPolicy,
      historyDepth: this.historyDepth,
      groupDelay: this.groupDelay,
      clearHistoryOnExternal: this.clearHistoryOnExternal,
      editable: this.editable,
      readOnly: this.readOnly,
      disabled: this.disabled,
      allowApiChangesWhenReadOnly: this.allowApiChangesWhenReadOnly,
      ...(this.maxLength !== undefined ? { maxLength: this.maxLength } : {}),
      ...(this.filterTransaction
        ? { filterTransaction: this.filterTransaction }
        : {}),
      ...(this.appendTransaction
        ? { appendTransaction: this.appendTransaction }
        : {}),
      ...(this.normalizers ? { normalizers: this.normalizers } : {}),
      ...(this.commands ? { commands: this.commands } : {}),
      deferDuringComposition: this.deferDuringComposition,
      changeDebounce: this.changeDebounce,
      coalesce: this.coalesceChanges,
      atomBackspace: this.atomBackspace,
      keepStoredMarks: this.keepStoredMarks,
    };
  }
  #schemaCache: RichTextSchema = richTextSchema;
  #schemaKey: unknown = undefined;
  #mount(initial?: unknown): void {
    this.#teardown();
    const codeExcludes = this.markOptions?.code?.excludes !== false;
    if (
      this.#schemaKey !== this.schema ||
      !this.#schemaCache ||
      this.#builtExcludes !== codeExcludes
    ) {
      this.#builtExcludes = codeExcludes;
      this.#schemaCache = this.resolvedSchema;
      this.#schemaKey = this.schema;
    }
    const raw =
      initial !== undefined
        ? initial
        : this.value !== undefined
          ? this.value
          : this.defaultValue;
    let migrated: unknown = raw;
    if (
      raw &&
      typeof raw === 'object' &&
      !Array.isArray(raw) &&
      (raw as Meta)['format'] === 'warui-richtext' &&
      this.schemaVersion !== undefined
    ) {
      try {
        const { doc, report } = migrateDocument(
          this.#schemaCache,
          fromJSON(this.#schemaCache, raw),
          this.migrations ?? {},
          this.schemaVersion,
          { failOnMissing: this.failOnMissingMigration },
        );
        migrated = doc;
        queueMicrotask(() => this.#fire('migrate', report, 'onMigrate'));
      } catch (e) {
        this.#lastLoadError = e;
        queueMicrotask(() =>
          this.#fire(
            'error',
            { code: 'migration', message: (e as Error).message },
            'onEditorError',
          ),
        );
        migrated = undefined;
      }
    }
    try {
      this.#core = new RichTextCore(this.#coreOptions(migrated));
      this.#lastLoadError = undefined;
    } catch (e) {
      this.#lastLoadError = e;
      this.#core = new RichTextCore({
        ...this.#coreOptions(undefined),
        strictMode: false,
      });
      queueMicrotask(() =>
        this.#fire(
          'error',
          { code: 'load', message: (e as Error).message },
          'onEditorError',
        ),
      );
    }
    const core = this.#core;
    this.#unsubscribe = [
      core.on(
        'transaction',
        (p: {
          transaction: WarRichTextEditorTransaction;
          state: WarRichTextEditorState;
          origin: WarRichTextEditorOrigin;
        }) => {
          this.#fire(
            'transaction',
            { transaction: p.transaction, state: p.state, origin: p.origin },
            'onTransaction',
          );
          this.#renderView();
          this.#syncToolbar();
          this.#checkMarkState();
        },
      ),
      core.on('change', (e: WarRichTextEditorChange) => {
        this.#syncForm();
        this.#fire('change', e, 'onValueChange', [e.value, e]);
        this.#revertIfControlled();
      }),
      core.on(
        'selection',
        (p: {
          selection: WarRichTextEditorSelection;
          origin: WarRichTextEditorOrigin;
        }) => {
          this.#fire(
            'selectionchange',
            { selection: p.selection, origin: p.origin },
            'onSelectionChange',
          );
          this.#applyDomSelection();
          this.#syncToolbar();
          this.#checkMarkState();
        },
      ),
      core.on('rejected', (p: WarRichTextEditorRejection) =>
        this.#fire(
          'transactionrejected',
          { reason: p.reason, origin: p.origin },
          'onTransactionRejected',
          [p],
        ),
      ),
      core.on(
        'normalize',
        (p: { report: WarRichTextEditorNormalizationReport; origin: string }) =>
          this.#fire('normalize', p, 'onNormalize'),
      ),
      core.on(
        'editable',
        (p: { editable: boolean; readOnly: boolean; disabled: boolean }) =>
          this.#fire('editablechange', p, 'onEditableChange'),
      ),
      core.on('composition', (p: { composing: boolean }) => {
        this.#fire(
          p.composing ? 'compositionstart' : 'compositionend',
          p,
          p.composing ? 'onCompositionStart' : 'onCompositionEnd',
        );
      }),
      core.on('attributeError', (i: WarRichTextEditorAttrIssue) =>
        this.#fire('attributeerror', i, 'onAttributeError'),
      ),
      core.on('error', (p: Meta) => this.#fire('error', p, 'onEditorError')),
    ];
    this.#map = new WeakMap();
    this.#syncForm();
  }
  #teardown(): void {
    clearTimeout(this.#markStateTimer);
    this.#markStateTimer = undefined;
    this.#markStateSig = '';
    for (const u of this.#unsubscribe) u();
    this.#unsubscribe = [];
    this.#core?.destroy();
    this.#core = undefined;
  }
  get core(): RichTextCore {
    if (!this.#core) this.#mount();
    return this.#core!;
  }
  /** The immutable editor state. */
  get state(): WarRichTextEditorState {
    return this.core.state;
  }
  get isComposing(): boolean {
    return this.#core?.isComposing ?? false;
  }
  get loadError(): unknown {
    return this.#lastLoadError;
  }
  #fire(
    name: string,
    detail: unknown,
    callback: Extract<keyof WarRichTextEditor, `on${string}`>,
    args?: unknown[],
  ): void {
    const cb = this[callback] as unknown;
    if (typeof cb === 'function')
      (cb as (...a: unknown[]) => void)(...(args ?? [detail]));
    this.emit(name, detail);
  }

  // ---- lifecycle --------------------------------------------------------------
  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.#core) this.#mount();
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#removeDocListeners();
    this.#core?.flushChanges();
    this.#ready = false;
  }
  override willUpdate(changed: PropertyValues): void {
    const core = this.#core;
    if (!core) return;
    const codeExcludes = this.markOptions?.code?.excludes !== false;
    if (
      (changed.has('schema') && this.#schemaKey !== this.schema) ||
      (changed.has('markOptions') &&
        codeExcludes !== this.#codeExcludes &&
        (!this.schema || this.schema === 'full'))
    ) {
      this.#codeExcludes = codeExcludes;
      const current = core.getValue();
      this.#mount(current);
      return;
    }
    if (
      changed.has('editable') ||
      changed.has('readOnly') ||
      changed.has('disabled') ||
      changed.has('allowApiChangesWhenReadOnly')
    ) {
      const was = core.editable;
      Object.assign(core.options, {
        editable: this.editable,
        readOnly: this.readOnly,
        disabled: this.disabled,
        allowApiChangesWhenReadOnly: this.allowApiChangesWhenReadOnly,
      });
      if (
        was !== core.editable ||
        changed.has('disabled') ||
        changed.has('readOnly')
      )
        core.emit('editable', {
          editable: core.editable,
          readOnly: this.readOnly,
          disabled: this.disabled,
        });
    }
    for (const k of [
      'maxLength',
      'filterTransaction',
      'appendTransaction',
      'normalizers',
      'historyDepth',
      'groupDelay',
      'changeDebounce',
      'atomBackspace',
      'deferDuringComposition',
      'strictMode',
      'attrPolicy',
      'clearHistoryOnExternal',
      'keepStoredMarks',
    ] as const)
      if (changed.has(k)) {
        const key =
          k === 'filterTransaction' || k === 'appendTransaction' ? k : k;
        (core.options as Meta)[key] = this[k];
      }
    if (changed.has('coalesceChanges'))
      core.options.coalesce = this.coalesceChanges;
    if (changed.has('value') && this.value !== undefined && this.#ready) {
      const incoming = this.#loadable(this.value);
      if (incoming)
        core.setValue(incoming, { origin: 'external', keepHistory: false });
    }
  }
  #loadable(v: unknown): unknown {
    try {
      const n = normalizeDoc(
        this.core.schema,
        parseContent(v, this.core.schema),
      ).doc;
      return docEquals(n, this.core.getValue()) ? null : n;
    } catch {
      return null;
    }
  }
  #revertIfControlled(): void {
    if (this.value === undefined || !this.#core) return;
    const hostDoc = this.#loadable(this.value);
    if (hostDoc)
      this.#core.setValue(hostDoc, { origin: 'external', keepHistory: true });
  }
  override firstUpdated(): void {
    this.#surface = this.renderRoot.querySelector<HTMLElement>('.surface');
    this.#ready = true;
    this.#renderView();
    this.#addDocListeners();
    if (this.autoFocus) this.focus();
    this.#fire('ready', {}, 'onReady', []);
  }
  override updated(): void {
    this.#surface = this.renderRoot.querySelector<HTMLElement>('.surface');
    this.#renderView();
  }

  // ---- rendering ----------------------------------------------------------------
  #renderView(): void {
    const surface = this.#surface;
    const core = this.#core;
    if (!surface || !core || this.#syncing) return;
    this.#syncing = true;
    try {
      this.#map = new WeakMap();
      renderInto(surface, core.getValue(), core.schema, this.#map);
      const empty = this.#isEmpty();
      surface.classList.toggle('empty', empty);
      const sel = core.state.selection;
      if (sel.type === 'node') {
        for (const el of surface.querySelectorAll('[data-node]'))
          if (this.#map.get(el)?.start === sel.from)
            (el as HTMLElement).dataset['selected'] = '';
      }
      this.#applyDomSelection();
    } finally {
      this.#syncing = false;
    }
  }
  #isEmpty(): boolean {
    const doc = this.#core!.getValue();
    const toks = tokensOf(doc);
    return (
      !toks.some((t) => t.k === 't' || t.k === 'l') &&
      toks.filter((t) => t.k === 'o').length <= 1
    );
  }
  #applyDomSelection(): void {
    const surface = this.#surface;
    const core = this.#core;
    if (!surface || !core || this.#syncing === undefined) return;
    const doc = this.ownerDocument;
    const rootNode = this.renderRoot as ShadowRoot;
    let active: Element | null = null;
    try {
      active = rootNode.activeElement ?? doc.activeElement;
    } catch {
      // some DOM implementations throw while another shadow tree owns the focus
    }
    if (active !== surface) return;
    const sel =
      (
        rootNode as unknown as { getSelection?: () => Selection | null }
      ).getSelection?.() ?? doc.getSelection?.();
    if (!sel || !sel.setBaseAndExtent) return;
    const model = core.state.selection;
    if (model.type !== 'text') return;
    const a = posToDom(this.#map, surface, model.anchor!);
    const h = posToDom(this.#map, surface, model.head!);
    if (a && h) {
      this.#syncing = true;
      try {
        sel.setBaseAndExtent(a.node, a.offset, h.node, h.offset);
      } finally {
        this.#syncing = false;
      }
    }
  }
  #modelFromDom(): void {
    const surface = this.#surface;
    const core = this.#core;
    if (!surface || !core || this.#syncing || core.isComposing) return;
    const rootNode = this.renderRoot as ShadowRoot;
    const sel =
      (
        rootNode as unknown as { getSelection?: () => Selection | null }
      ).getSelection?.() ?? this.ownerDocument.getSelection?.();
    if (!sel || !sel.anchorNode || !sel.focusNode) return;
    if (!surface.contains(sel.anchorNode) || !surface.contains(sel.focusNode))
      return;
    const a = domToPos(this.#map, surface, sel.anchorNode, sel.anchorOffset);
    const h = domToPos(this.#map, surface, sel.focusNode, sel.focusOffset);
    if (a === null || h === null) return;
    const next = textSel(a, h);
    const cur = core.state.selection;
    if (cur.type === 'text' && cur.anchor === a && cur.head === h) return;
    core.setSelection(next, 'user');
  }
  #addDocListeners(): void {
    if (this.#listenersOn) return;
    this.#listenersOn = true;
    this.ownerDocument.addEventListener(
      'selectionchange',
      this.#onSelectionChange,
    );
  }
  #removeDocListeners(): void {
    this.#listenersOn = false;
    this.ownerDocument.removeEventListener(
      'selectionchange',
      this.#onSelectionChange,
    );
  }
  #onSelectionChange = (): void => this.#modelFromDom();

  // ---- input -----------------------------------------------------------------------
  #onBeforeInput = (event: InputEvent): void => {
    const core = this.core;
    const type = event.inputType;
    if (type === 'insertCompositionText') return;
    event.preventDefault();
    if (!core.editable) {
      core.emit('rejected', {
        reason: this.disabled ? 'disabled' : 'readonly',
        origin: 'user',
      });
      return;
    }
    switch (type) {
      case 'insertText':
      case 'insertReplacementText':
        core.insertText(event.data ?? '', 'user');
        break;
      case 'insertParagraph':
        core.runAsUser('splitBlock');
        break;
      case 'insertLineBreak':
        core.runAsUser('insertContent', { type: 'hard_break' });
        break;
      case 'deleteContentBackward':
      case 'deleteWordBackward':
        core.runAsUser('deleteBackward', this.atomBackspace === 'select');
        break;
      case 'deleteContentForward':
      case 'deleteWordForward':
        core.runAsUser('deleteForward');
        break;
      case 'deleteByCut':
      case 'deleteByDrag':
        core.runAsUser('deleteSelection');
        break;
      case 'historyUndo':
        this.undo();
        break;
      case 'historyRedo':
        this.redo();
        break;
      case 'formatBold':
        core.runAsUser('toggleMark', 'bold');
        break;
      case 'formatItalic':
        core.runAsUser('toggleMark', 'italic');
        break;
      case 'formatUnderline':
        core.runAsUser('toggleMark', 'underline');
        break;
      default:
        break;
    }
  };
  #onKeyDown = (event: KeyboardEvent): void => {
    const core = this.core;
    const mod = event.ctrlKey || event.metaKey;
    const key = event.key.toLowerCase();
    if (mod && key === 'a') {
      event.preventDefault();
      core.setSelection({ type: 'all' }, 'user');
      return;
    }
    if (mod && key === 'z') {
      event.preventDefault();
      if (event.shiftKey) this.redo();
      else this.undo();
      return;
    }
    if (mod && key === 'y') {
      event.preventDefault();
      this.redo();
      return;
    }
    if (core.editable) {
      const platform = this.platform ?? detectPlatform();
      for (const [name, binding] of Object.entries(this.effectiveKeymap)) {
        if (!bindingMatches(event, binding, platform)) continue;
        event.preventDefault();
        this.#runCommand(name);
        return;
      }
    }
    if (
      (event.key === 'ArrowLeft' || event.key === 'ArrowRight') &&
      !event.shiftKey &&
      !mod
    ) {
      if (this.moveCaret(event.key === 'ArrowLeft' ? -1 : 1))
        event.preventDefault();
    }
  };
  #onCompositionStart = (): void => {
    this.#compositionSel = this.core.state.selection;
    this.#compositionMarks = this.core.state.storedMarks;
    this.core.compositionStart();
  };
  #onCompositionEnd = (event: CompositionEvent): void => {
    const core = this.core;
    const data = event.data ?? '';
    const start = this.#compositionSel;
    this.#compositionSel = undefined;
    if (start && core.editable) {
      core.setSelection(start, 'user');
      this.#renderView();
      if (data) core.insertText(data, 'user', this.#compositionMarks);
    } else this.#renderView();
    core.compositionEnd();
  };
  #onPaste = (event: ClipboardEvent): void => {
    event.preventDefault();
    if (!this.core.editable) return;
    const data = event.clipboardData;
    this.paste(
      {
        html: data?.getData('text/html') ?? '',
        text: data?.getData('text/plain') ?? '',
      },
      'paste',
    );
  };
  #onFocus = (): void => {
    this.#applyDomSelection();
  };

  // ---- public API --------------------------------------------------------------------
  /** The current document. */
  getValue(): WarRichTextEditorNode {
    return this.core.getValue();
  }
  /** Replaces the document programmatically. Returns false when unchanged or rejected. */
  setValue(
    value: WarRichTextEditorNode | string | readonly WarRichTextEditorNode[],
    origin: WarRichTextEditorOrigin = 'api',
  ): boolean {
    try {
      return this.core.setValue(value, {
        origin,
        keepHistory: origin !== 'external',
      });
    } catch (e) {
      this.#lastLoadError = e;
      this.#fire(
        'error',
        {
          code: 'load',
          message: (e as Error).message,
          report: e instanceof RichTextLoadError ? e.report : undefined,
        },
        'onEditorError',
      );
      return false;
    }
  }
  /** Normalizes a document and returns the repaired document with a report. */
  normalize(value?: WarRichTextEditorNode): {
    value: WarRichTextEditorNode;
    report: WarRichTextEditorNormalizationReport;
  } {
    const { doc, report } = normalizeDoc(
      this.core.schema,
      value ?? this.core.getValue(),
      { attrPolicy: this.attrPolicy },
    );
    return { value: doc, report };
  }
  /** Loads untrusted JSON: repairs it and reports every repair, or in strict mode throws and keeps the old document. */
  loadValue(value: unknown): {
    ok: boolean;
    report: WarRichTextEditorNormalizationReport;
    error?: string;
  } {
    const core = this.core;
    const raw = parseContent(value, core.schema);
    if (this.strictMode) {
      const errors = core.schema.validate(raw);
      if (errors.length) {
        const message = `Invalid document: ${errors.join('; ')}`;
        this.#fire('error', { code: 'strict', message }, 'onEditorError');
        return {
          ok: false,
          report: {
            changed: true,
            entries: errors.map((e) => ({
              path: e.split(':')[0]!,
              rule: 'invalid',
              action: 'reject',
              detail: e,
            })),
          },
          error: message,
        };
      }
    }
    const { doc, report } = normalizeDoc(core.schema, raw, {
      attrPolicy: this.attrPolicy,
    });
    if (report.changed)
      this.#fire('normalize', { report, origin: 'load' }, 'onNormalize');
    const ok = core.setValue(doc, { origin: 'api', keepHistory: true });
    return { ok: ok || !report.changed, report };
  }
  /** Replaces the document and discards history, like a fresh mount. */
  remount(value?: WarRichTextEditorNode | string): void {
    this.#mount(value ?? this.defaultValue);
    this.#renderView();
    this.#fire('ready', {}, 'onReady', []);
  }
  /** Restores the default value. */
  reset(): void {
    this.remount(this.defaultValue);
  }
  /** Removes listeners and the editor's DOM. */
  destroy(): void {
    this.#removeDocListeners();
    this.#teardown();
    this.#surface?.replaceChildren();
    this.#ready = false;
  }
  get isDestroyed(): boolean {
    return this.#core === undefined;
  }
  execute(command: string, ...args: unknown[]): boolean {
    return this.core.runAsUser(command, ...args);
  }
  runCommand(command: string, ...args: unknown[]): boolean {
    return this.core.run(command, ...args);
  }
  canExecute(command: string, ...args: unknown[]): boolean {
    return this.core.canExecute(command, ...args);
  }
  undo(): boolean {
    return this.core.editable || this.allowApiChangesWhenReadOnly
      ? this.core.undo()
      : false;
  }
  redo(): boolean {
    return this.core.editable || this.allowApiChangesWhenReadOnly
      ? this.core.redo()
      : false;
  }
  canUndo(): boolean {
    return this.core.canUndo();
  }
  canRedo(): boolean {
    return this.core.canRedo();
  }
  closeHistoryGroup(): void {
    this.core.closeHistoryGroup();
  }
  get historyDepthUsed(): number {
    return this.core.history.depth;
  }
  insertText(text: string): boolean {
    return this.core.insertText(text, 'api');
  }
  insertContent(
    content: WarRichTextEditorNode | WarRichTextEditorNode[],
  ): boolean {
    return this.core.run('insertContent', content);
  }
  /** Updates the attributes of the node at `pos` as one undoable step; values are coerced or rejected by `attrPolicy`. */
  updateAttributes(pos: number, attrs: Record<string, unknown>): boolean {
    const core = this.core;
    const tok = tokensOf(core.getValue())[pos];
    if (!tok || (tok.k !== 'o' && tok.k !== 'l')) return false;
    const issues: WarRichTextEditorAttrIssue[] = [];
    const merged = resolveAttrs(
      core.schema.nodes[tok.type]?.spec.attrs,
      { ...(tok.attrs ?? {}), ...attrs },
      this.attrPolicy,
      issues,
      tok.type,
    );
    for (const i of issues) this.#fire('attributeerror', i, 'onAttributeError');
    if (!merged) return false;
    return core.run('updateAttributes', pos, merged);
  }
  toggleMark(name: string, attrs?: Record<string, unknown>): boolean {
    return this.core.run('toggleMark', name, attrs);
  }
  /** Checks and normalizes the value attribute of a value mark; null when it is not acceptable. */
  #checkedAttrs(
    name: string,
    attrs: Record<string, unknown> | undefined,
  ): Record<string, unknown> | undefined | null {
    const key = richTextValueAttr[name];
    if (!key) return attrs;
    if (name === 'fontSize') {
      const c = this.#sizeConfig();
      const n = parseSize(attrStr(attrs?.[key]), c.unit);
      if (n === null) {
        this.#fire(
          'markrejected',
          { mark: name, value: attrs?.[key], reason: 'invalid' },
          'onMarkRejected',
        );
        return null;
      }
      const size = Math.min(c.max, Math.max(c.min, n));
      return { ...attrs, [key]: `${size}${c.unit}` };
    }
    const raw = attrs?.[key];
    const value =
      typeof raw === 'string' ? this.#normalizeValue(name, raw) : null;
    if (value === null) {
      this.#fire(
        'markrejected',
        { mark: name, value: raw, reason: 'invalid' },
        'onMarkRejected',
      );
      return null;
    }
    return { ...attrs, [key]: value };
  }
  /** Adds a mark with attributes to the selection or to an explicit range. */
  setMark(
    name: string,
    attrs?: Record<string, unknown>,
    range?: WarRichTextEditorRange,
  ): boolean {
    const checked = this.#checkedAttrs(name, attrs);
    if (checked === null) return false;
    return this.core.run('setMark', name, checked, range);
  }
  /** Removes a mark from the selection or from an explicit range. */
  unsetMark(name: string, range?: WarRichTextEditorRange): boolean {
    return this.core.run('unsetMark', name, range);
  }
  /** The state of every mark of the schema: active, inactive or mixed, with attributes when enabled. */
  getMarkState(): WarRichTextEditorMarkStates {
    const state = this.core.state;
    const out: WarRichTextEditorMarkStates = {};
    for (const name of Object.keys(state.schema.marks)) {
      const s = isMarkActive(state, name);
      const entry: WarRichTextEditorMarkStates[string] = {
        state: s === 'all' ? 'active' : s === 'some' ? 'mixed' : 'inactive',
      };
      if (this.markStateAttributes && s === 'all') {
        const m = activeMarks(state).find((x) => x.type === name);
        if (m?.attrs) entry.attrs = m.attrs;
      }
      out[name] = entry;
    }
    return out;
  }
  #markStateSig = '';
  #markStateTimer: ReturnType<typeof setTimeout> | undefined;
  /** Reports the mark state when it differs from the last report. */
  #checkMarkState(): void {
    const report = (): void => {
      this.#markStateTimer = undefined;
      if (!this.#core) return;
      const states = this.getMarkState();
      const sig = JSON.stringify(states);
      if (sig === this.#markStateSig) return;
      this.#markStateSig = sig;
      this.#fire('markstatechange', { marks: states }, 'onMarkStateChange', [
        states,
      ]);
    };
    if (this.markStateDebounce > 0) {
      clearTimeout(this.#markStateTimer);
      this.#markStateTimer = setTimeout(report, this.markStateDebounce);
    } else report();
  }
  isMarkActive(name: string): WarRichTextEditorMarkState {
    return isMarkActive(this.core.state, name);
  }
  /** The marks pending for the next typed text, or null when the caret's own marks apply. */
  getStoredMarks(): WarRichTextEditorMark[] | null {
    return this.core.state.storedMarks;
  }
  /** Sets the marks for the next typed text; null clears them. */
  setStoredMarks(marks: WarRichTextEditorMark[] | null): boolean {
    return this.core.dispatch(this.core.state.tr.setStoredMarks(marks), 'api');
  }
  get storedMarks(): WarRichTextEditorMark[] | null {
    return this.core.state.storedMarks;
  }
  get activeMarkList(): WarRichTextEditorMark[] {
    return activeMarks(this.core.state);
  }
  getSelection(): WarRichTextEditorSelection {
    return this.core.state.selection;
  }
  get selectionRange(): WarRichTextEditorRange {
    return selRange(this.core.state.selection, this.core.getValue());
  }
  setSelection(
    anchor: number | WarRichTextEditorSelection,
    head?: number,
  ): void {
    if (typeof anchor === 'number')
      this.core.setTextSelection(anchor, head ?? anchor, 'api');
    else this.core.setSelection(anchor, 'api');
  }
  selectNode(pos: number): boolean {
    return this.core.run('selectNode', pos);
  }
  selectAll(): void {
    this.core.setSelection({ type: 'all' }, 'api');
  }
  /** Focuses the editor, optionally placing the caret at a position, 'start', 'end' or a node. */
  focusAt(
    position?: number | 'start' | 'end' | WarRichTextEditorSelection,
  ): void {
    const core = this.core;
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
    this.#surface?.focus?.();
    this.#applyDomSelection();
  }
  override focus(options?: FocusOptions): void {
    if (this.disabled) return;
    this.#surface?.focus?.(options);
  }
  override blur(): void {
    this.#surface?.blur?.();
  }
  /** Scrolls the selection into view. */
  scrollToSelection(): void {
    const surface = this.#surface;
    const core = this.#core;
    if (!surface || !core) return;
    const { head } =
      core.state.selection.type === 'text'
        ? { head: core.state.selection.head! }
        : { head: selRange(core.state.selection, core.getValue()).from };
    const dom = posToDom(this.#map, surface, head);
    const el = dom
      ? dom.node.nodeType === 3
        ? dom.node.parentElement
        : (dom.node as HTMLElement)
      : null;
    el?.scrollIntoView?.({ block: 'nearest' });
  }
  /** Moves the caret one step; an atom counts as width 1. Returns true when it handled the move. */
  moveCaret(dir: -1 | 1): boolean {
    const core = this.core;
    const sel = core.state.selection;
    if (sel.type !== 'text' || sel.anchor !== sel.head) {
      if (sel.type === 'node' && this.gapCursor) return core.moveGap(dir);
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
    if (this.gapCursor) return core.moveGap(dir);
    return false;
  }
  /** Inserts clipboard content as one undoable step; HTML is sanitized and fitted to the schema. */
  paste(
    payload: { html?: string; text?: string },
    origin: WarRichTextEditorOrigin = 'paste',
  ): boolean {
    const core = this.core;
    const schema = core.schema;
    const html = payload.html ?? '';
    const text = payload.text ?? '';
    let nodes: WarRichTextEditorNode[];
    let removed: string[] = [];
    if (html && !this.pasteAsPlainText) {
      const parsed = parseHTML(html, {
        schema,
        stripUnknownMarks: this.stripUnknownMarks,
        ...this.#fontPolicy(),
      });
      nodes = parsed.nodes;
      removed = parsed.removed;
    } else {
      const lines = (text || textFromHtml(html)).split(/\r?\n/);
      const block = schema.defaultBlock;
      if (this.plainTextNewlines === 'break' && schema.hasNode('hard_break')) {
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
    if (this.transformPastedContent) nodes = this.transformPastedContent(nodes);
    this.onPaste?.({ html, text, nodes, removed });
    const fitted =
      normalizeDoc(
        schema,
        { type: schema.top, content: hoistInline(nodes, schema) },
        { attrPolicy: this.attrPolicy },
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
  getBookmark(): WarRichTextEditorBookmark {
    return this.core.getBookmark();
  }
  restoreBookmark(bookmark: WarRichTextEditorBookmark): void {
    this.core.restoreBookmark(bookmark);
  }
  /** A position that follows edits; read its pos and deleted flags. */
  trackPosition(
    pos: number,
    assoc: number = 1,
  ): WarRichTextEditorTrackedPosition {
    return this.core.trackPosition(pos, assoc);
  }
  createTransaction(): WarRichTextEditorTransaction {
    return this.core.createTransaction();
  }
  dispatch(
    tr: WarRichTextEditorTransaction,
    origin: WarRichTextEditorOrigin = 'api',
  ): boolean {
    return this.core.dispatch(tr, origin);
  }
  /** The document as a versioned JSON string. */
  toJSON(options: { stableKeyOrder?: boolean; pretty?: boolean } = {}): string {
    return toJSONString(this.core.schema, this.core.getValue(), {
      ...options,
      ...(this.schemaVersion !== undefined
        ? { schemaVersion: this.schemaVersion }
        : {}),
    });
  }
  toEnvelope(): WarRichTextEditorEnvelope {
    return toEnvelope(
      this.core.schema,
      this.core.getValue(),
      this.schemaVersion !== undefined
        ? { schemaVersion: this.schemaVersion }
        : {},
    );
  }
  fromJSON(json: string | object): {
    ok: boolean;
    report: WarRichTextEditorNormalizationReport;
    error?: string;
  } {
    try {
      const parsed = fromJSON(this.core.schema, json);
      let doc = parsed.doc;
      if (this.schemaVersion !== undefined) {
        const m = migrateDocument(
          this.core.schema,
          parsed,
          this.migrations ?? {},
          this.schemaVersion,
          { failOnMissing: this.failOnMissingMigration },
        );
        doc = m.doc;
        this.#fire('migrate', m.report, 'onMigrate');
      }
      return this.loadValue(doc);
    } catch (e) {
      const message = (e as Error).message;
      this.#fire('error', { code: 'json', message }, 'onEditorError');
      return {
        ok: false,
        report: { changed: false, entries: [] },
        error: message,
      };
    }
  }
  toHTML(options: { dataAttributes?: boolean } = {}): string {
    return toHTML(this.core.getValue(), {
      ...options,
      tags: resolveTags(this.markOptions),
      multicolor: this.markOptions?.['highlight']?.multicolor !== false,
    });
  }
  fromHTML(html: string): boolean {
    return this.core.setValue(
      fromHTML(html, this.core.schema, this.#fontPolicy()),
      { origin: 'api', keepHistory: true },
    );
  }
  toMarkdown(options: { flavor?: 'commonmark' | 'gfm' } = {}): string {
    return toMarkdown(this.core.schema, this.core.getValue(), {
      ...options,
      onLossyConversion: (r) => this.onLossyConversion?.(r),
    });
  }
  fromMarkdown(markdown: string): boolean {
    return this.core.setValue(fromMarkdown(markdown, this.core.schema), {
      origin: 'api',
      keepHistory: true,
    });
  }
  /** A hash of the document, equal for equal documents. */
  get hash(): string {
    return docHash(this.core.getValue());
  }
  get text(): string {
    return textContent(this.core.getValue());
  }
  get isEmpty(): boolean {
    return this.#core ? this.#isEmpty() : true;
  }

  // ---- forms ----------------------------------------------------------------------------
  formResetCallback(): void {
    this.reset();
  }
  formDisabledCallback(disabled: boolean): void {
    this.disabled = disabled;
  }
  #syncForm(): void {
    const i = this.internals;
    if (!i?.setFormValue || !this.#core) return;
    if (this.name) i.setFormValue(this.toJSON());
    if (i.setValidity) {
      if (this.required && !this.text.trim())
        i.setValidity({ valueMissing: true }, 'Content is required');
      else i.setValidity({});
    }
  }

  // ---- render ------------------------------------------------------------------------------
  protected override render(): WarRichTextEditorTemplateResult {
    const editable = this.core.editable;
    const labelled = this.labelledBy;
    return html`<div class="frame" part="frame">
      ${this.#renderToolbar()}
      <div
        class="surface"
        part="surface"
        role="textbox"
        aria-multiline="true"
        aria-label=${this.label || (labelled ? '' : 'Rich text editor')}
        aria-labelledby=${labelled || ''}
        aria-placeholder=${this.placeholder}
        aria-readonly=${this.readOnly ? 'true' : 'false'}
        aria-disabled=${this.disabled ? 'true' : 'false'}
        data-placeholder=${this.placeholder}
        contenteditable=${editable ? 'true' : 'false'}
        tabindex=${this.disabled ? -1 : 0}
        spellcheck="true"
        @beforeinput=${this.#onBeforeInput}
        @keydown=${this.#onKeyDown}
        @compositionstart=${this.#onCompositionStart}
        @compositionend=${this.#onCompositionEnd}
        @paste=${this.#onPaste}
        @focus=${this.#onFocus}
      ></div>
      <span class="sr-only" aria-live="polite">${this.#announce}</span>
    </div>`;
  }
}

function textFromHtml(html: string): string {
  const d = new DOMParser().parseFromString(
    `<body>${html}</body>`,
    'text/html',
  );
  return d.body.textContent ?? '';
}
function hoistInline(
  nodes: WarRichTextEditorNode[],
  schema: RichTextSchema,
): WarRichTextEditorNode[] {
  return nodes.map((n) =>
    schema.nodes[n.type]?.isInline
      ? { type: schema.defaultBlock, content: [n] }
      : n,
  );
}
defineWarElement('rich-text-editor', WarRichTextEditor);

declare global {
  interface HTMLElementTagNameMap {
    'war-rich-text-editor': WarRichTextEditor;
  }
}
