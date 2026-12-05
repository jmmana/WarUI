import { css, html, nothing, type PropertyValues } from 'lit';
import {
  formatMessage,
  Messages,
  resolveLocale,
} from '@warlockcode/warui-core';
import { watchLocale } from '../../base/locale-watch.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import {
  clampDimension,
  clampSelectionIndex,
  DEFAULT_ROWS,
  KEYBOARD_RESIZE_STEP_PX,
  normalizeCols,
  normalizeResize,
  normalizeWrap,
  parseCssPixels,
  resolveFontFamily,
  resolveFontSize,
  resolveLabelPlacement,
  resolveLineHeight,
  resolveMaxRows,
  resolveVisibleRows,
  safeString,
  type WarTextAreaEventSource,
} from './text-area-helpers.js';

export interface WarTextAreaInputDetail {
  value: string;
  previousValue: string;
  programmatic: boolean;
  source: WarTextAreaEventSource;
}

export interface WarTextAreaChangeDetail {
  value: string;
  previousValue: string;
  programmatic: boolean;
  source: WarTextAreaEventSource;
}

export interface WarTextAreaFocusDetail {
  value: string;
}

export interface WarTextAreaSelectDetail {
  selectionStart: number;
  selectionEnd: number;
  selectedText: string;
}

export interface WarTextAreaResetDetail {
  value: string;
  previousValue: string;
}

export interface WarTextAreaResizeDetail {
  width: number;
  height: number;
}

export interface WarTextAreaStrings {
  textAreaField?: string;
  textAreaResizeHandle?: string;
  textAreaResizeInstructions?: string;
  textAreaReset?: string;
  textAreaFocused?: string;
  textAreaDisabled?: string;
  textAreaReadOnly?: string;
}

const catalog = new Messages();
let nextId = 0;

/**
 * Multi-line text input with configurable rows, auto-grow, resize handle,
 * controlled mode, programmatic control, floating label, and accessibility.
 * @tag war-text-area
 * @attr {string} value - Current text value.
 * @attr {string} default-value - Initial value restored by `reset()`.
 * @attr {string} name - Form field name.
 * @attr {string} label - Visible label linked to the inner textarea.
 * @attr {boolean} floating-label - Floats the label when focused or non-empty.
 * @attr {'above' | 'inside' | 'floating'} label-placement - Label position: `above`, `inside`, or `floating`.
 * @attr {string} placeholder - Hint text shown when empty.
 * @attr {number} rows - Visible row count (defaults to `3`).
 * @attr {number} min-rows - Minimum visible rows.
 * @attr {number} max-rows - Maximum rows when `auto-grow` is enabled.
 * @attr {boolean} auto-grow - Automatically grows with content up to `max-rows`.
 * @attr {'vertical' | 'horizontal' | 'both' | 'none'} resize - Resize handle direction.
 * @attr {string} min-height - Minimum box height (CSS length, e.g. `80px`).
 * @attr {string} max-height - Maximum box height (CSS length, e.g. `320px`).
 * @attr {string} min-width - Minimum box width (CSS length, e.g. `160px`).
 * @attr {string} max-width - Maximum box width (CSS length, e.g. `480px`).
 * @attr {number} cols - Fixed character column width; omit for fluid container width.
 * @attr {'soft' | 'hard' | 'off'} wrap - Line wrapping mode (`soft`, `hard`, or `off`).
 * @attr {boolean} disabled - Disables interaction and form submission.
 * @attr {boolean} readonly - Prevents editing while remaining focusable and selectable.
 * @attr {string} disabled-reason - Explanatory text shown when disabled.
 * @attr {string} readonly-reason - Explanatory text shown when read-only.
 * @attr {string} font-family - Font preset (`sans`, `serif`, `mono`) or CSS font stack.
 * @attr {string} font-size - Font size preset (`sm`, `md`, `lg`) or CSS size.
 * @attr {string} line-height - Line height preset (`tight`, `normal`, `relaxed`) or CSS line-height.
 * @attr {boolean} controlled - Host owns `value`; user edits emit cancelable input requests.
 * @attr {boolean} autofocus - Focuses the textarea when connected.
 * @attr {boolean} select-on-focus - Selects all text when the textarea receives focus.
 * @attr {number} selection-start - Start index of the current text selection.
 * @attr {number} selection-end - End index of the current text selection.
 * @attr {string} aria-label - Accessible name when no visible label is provided.
 * @attr {string} aria-labelledby - ID reference(s) for accessible name.
 * @attr {string} locale - BCP 47 locale tag for built-in strings.
 * @fires war-text-area-input - Fired on every text edit. Detail: `{ value, previousValue, programmatic, source }`.
 * @fires war-text-area-change - Fired on commit, programmatic `setValue()`, or `reset()`. Detail: `{ value, previousValue, programmatic, source }`.
 * @fires war-text-area-focus - Fired when the textarea receives focus. Detail: `{ value }`.
 * @fires war-text-area-blur - Fired when the textarea loses focus. Detail: `{ value }`.
 * @fires war-text-area-select - Fired when the caret or selection changes. Detail: `{ selectionStart, selectionEnd, selectedText }`.
 * @fires war-text-area-reset - Fired when `reset()` is called. Detail: `{ value, previousValue }`.
 * @fires war-text-area-resize - Fired when resized via the handle. Detail: `{ width, height }`.
 * @csspart base - Outer field wrapper.
 * @csspart label - Linked `<label>` element.
 * @csspart container - Box wrapping the textarea and resize handle.
 * @csspart textarea - Native `<textarea>` element.
 * @csspart resize-handle - Interactive pointer and keyboard resize handle.
 * @csspart reason - Disabled or read-only reason text.
 */
export class WarTextArea extends WarElement {
  static formAssociated = true;

  static override properties = {
    value: { type: String },
    defaultValue: { type: String, attribute: 'default-value' },
    name: { type: String, reflect: true },
    label: { type: String },
    floatingLabel: { type: Boolean, attribute: 'floating-label', reflect: true },
    labelPlacement: { type: String, attribute: 'label-placement', reflect: true },
    placeholder: { type: String },
    rows: { type: Number },
    minRows: { type: Number, attribute: 'min-rows' },
    maxRows: { type: Number, attribute: 'max-rows' },
    autoGrow: { type: Boolean, attribute: 'auto-grow', reflect: true },
    resize: { type: String, reflect: true },
    minHeight: { type: String, attribute: 'min-height' },
    maxHeight: { type: String, attribute: 'max-height' },
    minWidth: { type: String, attribute: 'min-width' },
    maxWidth: { type: String, attribute: 'max-width' },
    cols: { type: Number },
    wrap: { type: String, reflect: true },
    disabled: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    disabledReason: { type: String, attribute: 'disabled-reason' },
    readOnlyReason: { type: String, attribute: 'readonly-reason' },
    fontFamily: { type: String, attribute: 'font-family' },
    fontSize: { type: String, attribute: 'font-size' },
    lineHeight: { type: String, attribute: 'line-height' },
    controlled: { type: Boolean, reflect: true },
    autofocus: { type: Boolean, reflect: true },
    selectOnFocus: { type: Boolean, attribute: 'select-on-focus' },
    selectionStart: { type: Number, attribute: 'selection-start' },
    selectionEnd: { type: Number, attribute: 'selection-end' },
    ariaLabel: { type: String, attribute: 'aria-label' },
    ariaLabelledby: { type: String, attribute: 'aria-labelledby' },
    locale: { type: String },
    i18n: { attribute: false },
    focused: { state: true },
    manualHeight: { state: true },
    manualWidth: { state: true },
  };

  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: block;
        inline-size: 100%;
        max-inline-size: 100%;
      }

      :host([hidden]) {
        display: none;
      }

      .base {
        display: flex;
        flex-direction: column;
        gap: var(--war-space-xs, 0.25rem);
        inline-size: 100%;
        max-inline-size: 100%;
      }

      .base.fixed-width {
        inline-size: fit-content;
        max-inline-size: 100%;
      }

      .label {
        display: inline-block;
        color: var(--war-text-area-label-color, var(--war-color-on-surface));
        font-size: var(--war-font-size-sm, 0.875rem);
        font-weight: var(--war-font-weight-medium, 500);
        line-height: var(--war-line-height-tight, 1.25);
        text-align: start;
        transition:
          transform var(--war-duration-fast, 150ms) ease,
          font-size var(--war-duration-fast, 150ms) ease,
          color var(--war-duration-fast, 150ms) ease;
      }

      .container {
        position: relative;
        display: flex;
        flex-direction: column;
        inline-size: 100%;
        max-inline-size: 100%;
        border: var(--war-border-width, 1px) solid
          var(--war-text-area-border-color, var(--war-color-border));
        border-radius: var(--war-text-area-radius, var(--war-radius-md, 0.375rem));
        background: var(--war-text-area-bg, var(--war-color-surface));
        transition:
          border-color var(--war-duration-fast, 150ms) ease,
          background-color var(--war-duration-fast, 150ms) ease;
      }

      .container.focused {
        border-color: var(
          --war-text-area-focus-border-color,
          var(--war-color-primary, Highlight)
        );
      }

      .container.disabled {
        background: var(
          --war-text-area-disabled-bg,
          var(--war-color-surface-disabled, var(--war-color-surface-subtle))
        );
        border-color: var(
          --war-text-area-disabled-border-color,
          var(--war-color-border-subtle, var(--war-color-border))
        );
        opacity: var(--war-opacity-disabled, 0.6);
        cursor: not-allowed;
      }

      .container.readonly {
        background: var(
          --war-text-area-readonly-bg,
          var(--war-color-surface-subtle, var(--war-color-surface))
        );
        border-style: dashed;
      }

      .container.placement-inside .label {
        padding-block: var(--war-space-xs, 0.25rem) 0;
        padding-inline: var(--war-space-sm, 0.75rem);
      }

      .container.placement-floating {
        padding-block-start: var(--war-space-md, 1rem);
      }

      .container.placement-floating .label {
        position: absolute;
        inset-block-start: var(--war-space-sm, 0.75rem);
        inset-inline-start: var(--war-space-sm, 0.75rem);
        pointer-events: none;
        transform-origin: top left;
        font-size: var(--war-font-size-md, 1rem);
        color: var(--war-color-on-surface-muted, GrayText);
      }

      :host(:dir(rtl)) .container.placement-floating .label {
        transform-origin: top right;
      }

      .container.placement-floating.floated .label {
        transform: translateY(-0.55rem) scale(0.82);
        color: var(
          --war-text-area-floating-label-color,
          var(--war-color-primary, Highlight)
        );
      }

      .container.placement-floating:not(.floated) .textarea::placeholder {
        color: transparent;
      }

      .textarea {
        display: block;
        inline-size: 100%;
        max-inline-size: 100%;
        padding-block: var(--war-text-area-padding-y, var(--war-space-sm, 0.5rem));
        padding-inline: var(--war-text-area-padding-x, var(--war-space-sm, 0.75rem));
        border: 0;
        border-radius: inherit;
        background: transparent;
        color: var(--war-text-area-color, var(--war-color-on-surface));
        font-family: var(--_font-family);
        font-size: var(--_font-size);
        line-height: var(--_line-height);
        min-block-size: calc(
          var(--_min-rows, 3) * 1em * var(--_line-height-factor, 1.5) +
            var(--war-text-area-padding-y, var(--war-space-sm, 0.5rem)) * 2
        );
        text-align: start;
        outline: none;
        transition: height var(--war-duration-fast, 120ms) ease;
      }

      .textarea.fixed-cols {
        inline-size: auto;
        max-inline-size: 100%;
      }

      .textarea.wrap-off {
        white-space: pre;
        overflow-x: auto;
        overflow-wrap: normal;
      }

      .textarea.wrap-on {
        white-space: pre-wrap;
        overflow-wrap: anywhere;
      }

      .textarea::placeholder {
        color: var(--war-text-area-placeholder-color, var(--war-color-on-surface-muted, GrayText));
      }

      .textarea:disabled {
        cursor: not-allowed;
        color: var(--war-color-on-surface-disabled, GrayText);
      }

      .textarea:read-only:not(:disabled) {
        cursor: text;
      }

      .resize-handle {
        position: absolute;
        inset-block-end: 0;
        inset-inline-end: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        inline-size: 1.25rem;
        block-size: 1.25rem;
        padding: 0;
        border: 0;
        background: transparent;
        color: var(--war-color-on-surface-muted, GrayText);
        touch-action: none;
        user-select: none;
      }

      .resize-handle.dir-vertical {
        cursor: ns-resize;
      }

      .resize-handle.dir-horizontal {
        cursor: ew-resize;
      }

      .resize-handle.dir-both {
        cursor: nwse-resize;
      }

      :host(:dir(rtl)) .resize-handle.dir-both {
        cursor: nesw-resize;
      }

      .resize-grip {
        inline-size: 0.625rem;
        block-size: 0.625rem;
        border-inline-end: 2px solid currentColor;
        border-block-end: 2px solid currentColor;
        opacity: 0.7;
      }

      .reason {
        margin: 0;
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-on-surface-muted, GrayText);
        line-height: var(--war-line-height-normal, 1.4);
        text-align: start;
      }

      @media (prefers-reduced-motion: reduce) {
        .label,
        .container,
        .textarea {
          transition: none;
        }
      }
    `,
  ];

  declare value: string;
  declare defaultValue: string;
  declare name: string;
  declare label: string;
  declare floatingLabel: boolean;
  declare labelPlacement: 'above' | 'inside' | 'floating';
  declare placeholder: string;
  declare rows: number;
  declare minRows: number | undefined;
  declare maxRows: number | undefined;
  declare autoGrow: boolean;
  declare resize: 'vertical' | 'horizontal' | 'both' | 'none';
  declare minHeight: string;
  declare maxHeight: string;
  declare minWidth: string;
  declare maxWidth: string;
  declare cols: number | undefined;
  declare wrap: 'soft' | 'hard' | 'off';
  declare disabled: boolean;
  declare readOnly: boolean;
  declare disabledReason: string;
  declare readOnlyReason: string;
  declare fontFamily: string;
  declare fontSize: string;
  declare lineHeight: string;
  declare controlled: boolean;
  declare autofocus: boolean;
  declare selectOnFocus: boolean;
  declare selectionStart: number | undefined;
  declare selectionEnd: number | undefined;
  declare ariaLabel: string | null;
  declare ariaLabelledby: string | null;
  declare locale: string;
  declare i18n: WarTextAreaStrings | undefined;

  private declare focused: boolean;
  private declare manualHeight: number | undefined;
  private declare manualWidth: number | undefined;

  private readonly textareaId = `war-text-area-${++nextId}`;
  private readonly reasonId = `${this.textareaId}-reason`;
  private readonly internals: ElementInternals | undefined;
  private readonly live: LiveRegionController;
  private committedValue = '';
  private initializedDefault = false;
  private isComposing = false;
  private pendingFocus: FocusOptions | undefined;
  private savedSelection: { start: number; end: number } | undefined;
  private lastReportedSelection: { start: number; end: number } | undefined;
  private resizeObserver: ResizeObserver | undefined;
  private activePointerDrag:
    | {
        pointerId: number;
        startX: number;
        startY: number;
        startWidth: number;
        startHeight: number;
      }
    | undefined;

  constructor() {
    super();
    this.value = '';
    this.defaultValue = '';
    this.name = '';
    this.label = '';
    this.floatingLabel = false;
    this.labelPlacement = 'above';
    this.placeholder = '';
    this.rows = DEFAULT_ROWS;
    this.minRows = undefined;
    this.maxRows = undefined;
    this.autoGrow = false;
    this.resize = 'vertical';
    this.minHeight = '';
    this.maxHeight = '';
    this.minWidth = '';
    this.maxWidth = '';
    this.cols = undefined;
    this.wrap = 'soft';
    this.disabled = false;
    this.readOnly = false;
    this.disabledReason = '';
    this.readOnlyReason = '';
    this.fontFamily = '';
    this.fontSize = '';
    this.lineHeight = '';
    this.controlled = false;
    this.autofocus = false;
    this.selectOnFocus = false;
    this.selectionStart = undefined;
    this.selectionEnd = undefined;
    this.ariaLabel = null;
    this.ariaLabelledby = null;
    this.locale = '';
    this.i18n = undefined;
    this.focused = false;
    this.manualHeight = undefined;
    this.manualWidth = undefined;
    this.internals =
      typeof this.attachInternals === 'function'
        ? this.attachInternals()
        : undefined;
    this.live = new LiveRegionController(this);
  }

  /** Whether the current value differs from `defaultValue`. */
  get dirty(): boolean {
    return this.value !== (safeString(this.defaultValue) ?? '');
  }

  private get textareaElement(): HTMLTextAreaElement | null {
    return this.shadowRoot?.querySelector('textarea') ?? null;
  }

  private activeLocale(): string {
    return resolveLocale(
      this.locale ||
        this.closest('[lang]')?.getAttribute('lang') ||
        this.ownerDocument.documentElement.lang ||
        'en',
    );
  }

  private t(
    key: keyof WarTextAreaStrings,
    values: Readonly<Record<string, string | number>> = {},
  ): string {
    const locale = this.activeLocale();
    const override = this.i18n?.[key];
    if (override) return formatMessage(override, locale, values);
    if (!catalog.has(key, locale)) {
      void catalog.load(locale).then(() => {
        if (this.isConnected && catalog.has(key, locale)) this.requestUpdate();
      });
    }
    return catalog.format(key, locale, values);
  }

  private resolvedAccessibleName(): string {
    if (this.label) return this.label;
    if (this.ariaLabel) return this.ariaLabel;
    return this.t('textAreaField');
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.initializedDefault) {
      this.initializedDefault = true;
      const initialDefault = safeString(this.defaultValue) ?? '';
      if (this.value === '' && initialDefault !== '') {
        this.value = initialDefault;
      }
      this.committedValue = this.value;
    }
    this.syncFormValue();
    this.disposables.add(watchLocale(this, () => this.requestUpdate()));

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => {
        if (this.autoGrow) this.syncAutoGrow();
      });
      this.resizeObserver.observe(this);
      this.disposables.add(() => {
        this.resizeObserver?.disconnect();
        this.resizeObserver = undefined;
      });
    }

    const fonts = this.ownerDocument.fonts as FontFaceSet | undefined;
    if (fonts) {
      void fonts.ready.then(() => {
        if (this.isConnected && this.autoGrow) this.syncAutoGrow();
      });
    }
  }

  override firstUpdated(): void {
    const textarea = this.textareaElement;
    if (textarea) {
      textarea.value = this.value;
      if (this.selectionStart !== undefined || this.selectionEnd !== undefined) {
        this.applySelectionToElement(
          this.selectionStart ?? 0,
          this.selectionEnd ?? this.selectionStart ?? 0,
        );
      }
    }
    if (this.autoGrow) this.syncAutoGrow();
    if (this.pendingFocus && !this.disabled) {
      const opts = this.pendingFocus;
      this.pendingFocus = undefined;
      this.focusTextarea(opts, true);
    } else if (this.autofocus && !this.disabled) {
      this.focusTextarea(undefined, false);
    }
  }

  override willUpdate(changed: PropertyValues<this>): void {
    const textarea = this.textareaElement;
    if (
      textarea &&
      this.shadowRoot?.activeElement === textarea &&
      !this.savedSelection
    ) {
      this.savedSelection = {
        start: textarea.selectionStart,
        end: textarea.selectionEnd,
      };
    }
    if (changed.has('value') || changed.has('disabled')) {
      this.syncFormValue();
    }
  }

  override updated(changed: PropertyValues<this>): void {
    const textarea = this.textareaElement;
    if (textarea) {
      if (textarea.value !== this.value && !this.isComposing) {
        textarea.value = this.value;
      }

      if (changed.has('selectionStart') || changed.has('selectionEnd')) {
        if (
          this.selectionStart !== undefined ||
          this.selectionEnd !== undefined
        ) {
          this.applySelectionToElement(
            this.selectionStart ?? 0,
            this.selectionEnd ?? this.selectionStart ?? 0,
          );
        }
      } else if (
        this.savedSelection &&
        this.shadowRoot?.activeElement === textarea
      ) {
        this.applySelectionToElement(
          this.savedSelection.start,
          this.savedSelection.end,
        );
      }
    }
    this.savedSelection = undefined;

    if (
      changed.has('value') ||
      changed.has('autoGrow') ||
      changed.has('rows') ||
      changed.has('minRows') ||
      changed.has('maxRows') ||
      changed.has('fontFamily') ||
      changed.has('fontSize') ||
      changed.has('lineHeight') ||
      changed.has('cols')
    ) {
      if (this.autoGrow) {
        this.syncAutoGrow();
      } else if (changed.has('autoGrow') && textarea) {
        textarea.style.height = '';
        textarea.style.overflowY = '';
      }
    }
  }

  /** Native form reset callback. */
  formResetCallback(): void {
    this.reset();
  }

  /**
   * Restores `value` to `defaultValue`, raising one change event when the value
   * changes and announcing the reset to assistive technology.
   */
  reset(): void {
    const next = safeString(this.defaultValue) ?? '';
    const previous = this.value;
    const changed = next !== previous;

    this.value = next;
    this.committedValue = next;
    const textarea = this.textareaElement;
    if (textarea) textarea.value = next;
    this.syncFormValue();
    if (this.autoGrow) this.syncAutoGrow();

    this.emit<WarTextAreaResetDetail>('text-area-reset', {
      value: next,
      previousValue: previous,
    });

    if (changed) {
      this.emit<WarTextAreaChangeDetail>('text-area-change', {
        value: next,
        previousValue: previous,
        programmatic: true,
        source: 'reset',
      });
    }

    this.live.announce(this.t('textAreaReset'));
  }

  /**
   * Sets the value programmatically. Non-string inputs are ignored safely.
   * Events emitted from this method carry `programmatic: true`.
   */
  setValue(nextValue: string): void {
    const valid = safeString(nextValue);
    if (valid === undefined) return;
    const previous = this.value;

    if (this.controlled) {
      this.emit<WarTextAreaInputDetail>(
        'text-area-input',
        {
          value: valid,
          previousValue: previous,
          programmatic: true,
          source: 'programmatic',
        },
        { cancelable: true },
      );
      return;
    }

    this.value = valid;
    this.committedValue = valid;
    const textarea = this.textareaElement;
    if (textarea) textarea.value = valid;
    this.syncFormValue();
    if (this.autoGrow) this.syncAutoGrow();

    this.emit<WarTextAreaInputDetail>(
      'text-area-input',
      {
        value: valid,
        previousValue: previous,
        programmatic: true,
        source: 'programmatic',
      },
      { cancelable: true },
    );

    if (valid !== previous) {
      this.emit<WarTextAreaChangeDetail>('text-area-change', {
        value: valid,
        previousValue: previous,
        programmatic: true,
        source: 'programmatic',
      });
    }
  }

  /** Focuses the inner textarea safely; announces programmatic focus. */
  override focus(options?: FocusOptions): void {
    if (!this.isConnected || this.disabled) return;
    if (!this.textareaElement) {
      this.pendingFocus = options ?? {};
      return;
    }
    this.focusTextarea(options, true);
  }

  /** Selects all text in the textarea. */
  select(): void {
    if (!this.isConnected || this.disabled) return;
    const length = this.value.length;
    this.setSelectionRange(0, length);
  }

  /** Sets the caret or selection range safely, clamping to `[0, value.length]`. */
  setSelectionRange(
    start: number,
    end: number,
    direction?: 'forward' | 'backward' | 'none',
  ): void {
    const length = this.value.length;
    const clampedStart = clampSelectionIndex(start, length);
    const clampedEnd = Math.max(clampedStart, clampSelectionIndex(end, length));
    this.selectionStart = clampedStart;
    this.selectionEnd = clampedEnd;
    this.savedSelection = { start: clampedStart, end: clampedEnd };
    this.applySelectionToElement(clampedStart, clampedEnd, direction);
    this.reportSelection(clampedStart, clampedEnd);
  }

  /** Scrolls the inner textarea to the given offsets safely. */
  scrollToPosition(top: number, left = 0): void {
    if (!this.isConnected) return;
    const textarea = this.textareaElement;
    if (!textarea) return;
    if (Number.isFinite(top)) textarea.scrollTop = Math.max(0, top);
    if (Number.isFinite(left)) textarea.scrollLeft = Math.max(0, left);
  }

  private focusTextarea(
    options: FocusOptions | undefined,
    announce: boolean,
  ): void {
    const textarea = this.textareaElement;
    if (!textarea || this.disabled) return;
    textarea.focus(options);
    if (announce) {
      this.live.announce(
        this.t('textAreaFocused', {
          label: this.resolvedAccessibleName(),
        }),
      );
    }
  }

  private applySelectionToElement(
    start: number,
    end: number,
    direction?: 'forward' | 'backward' | 'none',
  ): void {
    const textarea = this.textareaElement;
    if (!textarea) return;
    const length = textarea.value.length;
    const s = clampSelectionIndex(start, length);
    const e = Math.max(s, clampSelectionIndex(end, length));
    try {
      textarea.setSelectionRange(s, e, direction);
    } catch {
      // Some environments disallow setSelectionRange on detached elements.
    }
  }

  private reportSelection(start: number, end: number): void {
    if (
      this.lastReportedSelection?.start === start &&
      this.lastReportedSelection?.end === end
    ) {
      return;
    }
    this.lastReportedSelection = { start, end };
    this.selectionStart = start;
    this.selectionEnd = end;
    this.emit<WarTextAreaSelectDetail>('text-area-select', {
      selectionStart: start,
      selectionEnd: end,
      selectedText: this.value.slice(start, end),
    });
  }

  private syncFormValue(): void {
    if (!this.internals) return;
    this.internals.setFormValue(this.disabled ? null : this.value);
  }

  private syncAutoGrow(): void {
    const textarea = this.textareaElement;
    if (!textarea || !this.autoGrow) return;

    const visibleRows = resolveVisibleRows(this.rows, this.minRows);
    const maxRows = resolveMaxRows(visibleRows, this.maxRows);

    const view = this.ownerDocument.defaultView;
    const computed = view ? view.getComputedStyle(textarea) : undefined;
    const rawLineHeight = computed?.lineHeight ?? '';
    const rawFontSize = computed?.fontSize ?? '';
    const fontSizePx =
      rawFontSize.endsWith('px') && Number.parseFloat(rawFontSize) > 0
        ? Number.parseFloat(rawFontSize)
        : 16;
    const lineHeightPx =
      rawLineHeight.endsWith('px') && Number.parseFloat(rawLineHeight) > 0
        ? Number.parseFloat(rawLineHeight)
        : Number.parseFloat(rawLineHeight) > 0
          ? Number.parseFloat(rawLineHeight) * fontSizePx
          : fontSizePx * 1.5;
    const padTop = computed
      ? Number.parseFloat(computed.paddingTop) || 0
      : 8;
    const padBottom = computed
      ? Number.parseFloat(computed.paddingBottom) || 0
      : 8;
    const verticalPadding = padTop + padBottom;

    const minHeightPx = Math.ceil(visibleRows * lineHeightPx + verticalPadding);
    const maxHeightPx =
      maxRows !== undefined
        ? Math.ceil(maxRows * lineHeightPx + verticalPadding)
        : undefined;

    const scrollX = view?.scrollX ?? 0;
    const scrollY = view?.scrollY ?? 0;

    textarea.style.height = 'auto';
    const contentHeight = Math.max(textarea.scrollHeight, minHeightPx);
    const nextHeight =
      maxHeightPx !== undefined
        ? Math.min(contentHeight, maxHeightPx)
        : contentHeight;

    textarea.style.height = `${nextHeight}px`;
    textarea.style.overflowY =
      maxHeightPx !== undefined && contentHeight > maxHeightPx
        ? 'auto'
        : 'hidden';

    if (view && (view.scrollX !== scrollX || view.scrollY !== scrollY)) {
      view.scrollTo(scrollX, scrollY);
    }
  }

  private handleCompositionStart = (): void => {
    this.isComposing = true;
  };

  private handleCompositionEnd = (event: CompositionEvent): void => {
    this.isComposing = false;
    const textarea = event.target as HTMLTextAreaElement;
    this.processUserInput(textarea);
  };

  private handleInput = (event: Event): void => {
    const textarea = event.target as HTMLTextAreaElement;
    if (this.isComposing) return;
    this.processUserInput(textarea);
  };

  private processUserInput(textarea: HTMLTextAreaElement): void {
    const proposed = textarea.value;
    const previous = this.value;
    const caretStart = textarea.selectionStart;
    const caretEnd = textarea.selectionEnd;

    if (this.controlled) {
      this.emit<WarTextAreaInputDetail>(
        'text-area-input',
        {
          value: proposed,
          previousValue: previous,
          programmatic: false,
          source: 'user',
        },
        { cancelable: true },
      );

      // Reconcile native textarea with host-owned value without losing caret.
      if (this.value === proposed) {
        this.savedSelection = { start: caretStart, end: caretEnd };
        this.applySelectionToElement(caretStart, caretEnd);
      } else {
        textarea.value = this.value;
        const clampedStart = clampSelectionIndex(caretStart, this.value.length);
        const clampedEnd = clampSelectionIndex(caretEnd, this.value.length);
        this.savedSelection = { start: clampedStart, end: clampedEnd };
        this.applySelectionToElement(clampedStart, clampedEnd);
      }
      if (this.autoGrow) this.syncAutoGrow();
      return;
    }

    this.value = proposed;
    this.savedSelection = { start: caretStart, end: caretEnd };
    this.syncFormValue();
    if (this.autoGrow) this.syncAutoGrow();

    this.emit<WarTextAreaInputDetail>(
      'text-area-input',
      {
        value: proposed,
        previousValue: previous,
        programmatic: false,
        source: 'user',
      },
      { cancelable: true },
    );
  }

  private handleChange = (): void => {
    const previous = this.committedValue;
    if (this.value === previous) return;
    this.committedValue = this.value;
    this.emit<WarTextAreaChangeDetail>('text-area-change', {
      value: this.value,
      previousValue: previous,
      programmatic: false,
      source: 'user',
    });
  };

  private handleFocus = (): void => {
    this.focused = true;
    if (this.selectOnFocus && this.value.length > 0) {
      this.select();
    }
    this.emit<WarTextAreaFocusDetail>('text-area-focus', {
      value: this.value,
    });
  };

  private handleBlur = (): void => {
    this.focused = false;
    this.emit<WarTextAreaFocusDetail>('text-area-blur', {
      value: this.value,
    });
  };

  private handleSelectionActivity = (): void => {
    const textarea = this.textareaElement;
    if (!textarea) return;
    this.reportSelection(textarea.selectionStart, textarea.selectionEnd);
  };

  private applyManualDimensions(
    width: number | undefined,
    height: number | undefined,
  ): void {
    const minW = parseCssPixels(this.minWidth);
    const maxW = parseCssPixels(this.maxWidth);
    const minH = parseCssPixels(this.minHeight);
    const maxH = parseCssPixels(this.maxHeight);

    const nextWidth =
      width !== undefined ? clampDimension(width, minW ?? 80, maxW) : this.manualWidth;
    const nextHeight =
      height !== undefined ? clampDimension(height, minH ?? 48, maxH) : this.manualHeight;

    this.manualWidth = nextWidth;
    this.manualHeight = nextHeight;

    const textarea = this.textareaElement;
    const rect = textarea?.getBoundingClientRect();
    this.emit<WarTextAreaResizeDetail>('text-area-resize', {
      width: Math.round(nextWidth ?? rect?.width ?? 0),
      height: Math.round(nextHeight ?? rect?.height ?? 0),
    });
  }

  private handleResizePointerDown = (event: PointerEvent): void => {
    if (this.disabled || normalizeResize(this.resize) === 'none') return;
    const textarea = this.textareaElement;
    if (!textarea) return;
    const handle = event.currentTarget as HTMLElement;
    const rect = textarea.getBoundingClientRect();
    this.activePointerDrag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startWidth: this.manualWidth ?? (rect.width || 240),
      startHeight: this.manualHeight ?? (rect.height || 80),
    };
    if (typeof handle.setPointerCapture === 'function') {
      try {
        handle.setPointerCapture(event.pointerId);
      } catch {
        // Synthetic PointerEvents in unit tests may not have an active pointer.
      }
    }
    event.preventDefault();
  };

  private handleResizePointerMove = (event: PointerEvent): void => {
    const drag = this.activePointerDrag;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const mode = normalizeResize(this.resize);
    const rtlFactor = this.direction === 'rtl' ? -1 : 1;
    const dx = (event.clientX - drag.startX) * rtlFactor;
    const dy = event.clientY - drag.startY;

    const nextWidth =
      mode === 'horizontal' || mode === 'both' ? drag.startWidth + dx : undefined;
    const nextHeight =
      mode === 'vertical' || mode === 'both' ? drag.startHeight + dy : undefined;

    this.applyManualDimensions(nextWidth, nextHeight);
  };

  private handleResizePointerUp = (event: PointerEvent): void => {
    if (this.activePointerDrag?.pointerId === event.pointerId) {
      this.activePointerDrag = undefined;
    }
  };

  private handleResizeKeyDown = (event: KeyboardEvent): void => {
    if (this.disabled) return;
    const mode = normalizeResize(this.resize);
    if (mode === 'none') return;

    if (event.key === 'Home') {
      event.preventDefault();
      this.manualWidth = undefined;
      this.manualHeight = undefined;
      this.emit<WarTextAreaResizeDetail>('text-area-resize', {
        width: 0,
        height: 0,
      });
      return;
    }

    const textarea = this.textareaElement;
    const rect = textarea?.getBoundingClientRect();
    const currentWidth = this.manualWidth ?? (rect?.width || 240);
    const currentHeight = this.manualHeight ?? (rect?.height || 80);
    const rtlFactor = this.direction === 'rtl' ? -1 : 1;

    if (
      (event.key === 'ArrowDown' || event.key === 'ArrowUp') &&
      (mode === 'vertical' || mode === 'both')
    ) {
      event.preventDefault();
      const delta =
        event.key === 'ArrowDown'
          ? KEYBOARD_RESIZE_STEP_PX
          : -KEYBOARD_RESIZE_STEP_PX;
      this.applyManualDimensions(undefined, currentHeight + delta);
      return;
    }

    if (
      (event.key === 'ArrowRight' || event.key === 'ArrowLeft') &&
      (mode === 'horizontal' || mode === 'both')
    ) {
      event.preventDefault();
      const delta =
        (event.key === 'ArrowRight'
          ? KEYBOARD_RESIZE_STEP_PX
          : -KEYBOARD_RESIZE_STEP_PX) * rtlFactor;
      this.applyManualDimensions(currentWidth + delta, undefined);
    }
  };

  override render() {
    const visibleRows = resolveVisibleRows(this.rows, this.minRows);
    const cols = normalizeCols(this.cols);
    const resizeMode = normalizeResize(this.resize);
    const wrapMode = normalizeWrap(this.wrap);
    const placement = resolveLabelPlacement(
      this.labelPlacement,
      this.floatingLabel,
    );
    const isFloated =
      placement === 'floating' &&
      (this.focused || this.value.length > 0 || this.placeholder.length > 0);
    const activeReason = this.disabled
      ? this.disabledReason
      : this.readOnly
        ? this.readOnlyReason
        : '';

    const fontFamilyCss = resolveFontFamily(this.fontFamily);
    const fontSizeCss = resolveFontSize(this.fontSize);
    const lineHeightCss = resolveLineHeight(this.lineHeight);
    const numericLineHeight = Number.parseFloat(this.lineHeight);
    const lineHeightFactor =
      Number.isFinite(numericLineHeight) && numericLineHeight > 0
        ? numericLineHeight
        : this.lineHeight === 'tight'
          ? 1.25
          : this.lineHeight === 'relaxed'
            ? 1.75
            : 1.5;

    const textareaStyles = [
      `--_min-rows:${visibleRows}`,
      `--_font-family:${fontFamilyCss}`,
      `--_font-size:${fontSizeCss}`,
      `--_line-height:${lineHeightCss}`,
      `--_line-height-factor:${lineHeightFactor}`,
      `resize:${resizeMode}`,
      this.minHeight ? `min-block-size:${this.minHeight}` : '',
      this.maxHeight ? `max-block-size:${this.maxHeight}` : '',
      this.minWidth ? `min-inline-size:${this.minWidth}` : '',
      this.maxWidth ? `max-inline-size:${this.maxWidth}` : '',
      this.manualHeight !== undefined ? `block-size:${this.manualHeight}px` : '',
      this.manualWidth !== undefined ? `inline-size:${this.manualWidth}px` : '',
    ]
      .filter(Boolean)
      .join(';');

    const containerStyles =
      this.manualWidth !== undefined
        ? `inline-size:${this.manualWidth}px`
        : '';

    const labelTemplate = this.label
      ? html`<label part="label" class="label" for=${this.textareaId}
          >${this.label}</label
        >`
      : nothing;

    const needsAriaLabel = !this.label && !this.ariaLabelledby;
    const computedAriaLabel = needsAriaLabel
      ? this.ariaLabel || this.t('textAreaField')
      : nothing;

    return html`
      <div
        part="base"
        class=${cols !== undefined ? 'base fixed-width' : 'base'}
      >
        ${placement === 'above' ? labelTemplate : nothing}
        <div
          part="container"
          class=${[
            'container',
            `placement-${placement}`,
            isFloated ? 'floated' : '',
            this.focused ? 'focused' : '',
            this.disabled ? 'disabled' : '',
            this.readOnly ? 'readonly' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          style=${containerStyles}
        >
          ${placement !== 'above' ? labelTemplate : nothing}
          <textarea
            part="textarea"
            id=${this.textareaId}
            class=${[
              'textarea',
              cols !== undefined ? 'fixed-cols' : '',
              wrapMode === 'off' ? 'wrap-off' : 'wrap-on',
            ]
              .filter(Boolean)
              .join(' ')}
            style=${textareaStyles}
            name=${this.name || nothing}
            rows=${visibleRows}
            cols=${cols ?? nothing}
            wrap=${wrapMode}
            placeholder=${this.placeholder || nothing}
            ?disabled=${this.disabled}
            ?readonly=${this.readOnly}
            aria-label=${computedAriaLabel}
            aria-labelledby=${this.ariaLabelledby || nothing}
            aria-describedby=${activeReason ? this.reasonId : nothing}
            aria-readonly=${this.readOnly ? 'true' : nothing}
            aria-multiline="true"
            .value=${this.value}
            @input=${this.handleInput}
            @change=${this.handleChange}
            @focus=${this.handleFocus}
            @blur=${this.handleBlur}
            @select=${this.handleSelectionActivity}
            @keyup=${this.handleSelectionActivity}
            @mouseup=${this.handleSelectionActivity}
            @compositionstart=${this.handleCompositionStart}
            @compositionend=${this.handleCompositionEnd}
          ></textarea>
          ${resizeMode !== 'none' && !this.disabled
            ? html`<button
                type="button"
                part="resize-handle"
                class=${`resize-handle dir-${resizeMode}`}
                aria-label=${`${this.t('textAreaResizeHandle')}. ${this.t('textAreaResizeInstructions')}`}
                @pointerdown=${this.handleResizePointerDown}
                @pointermove=${this.handleResizePointerMove}
                @pointerup=${this.handleResizePointerUp}
                @pointercancel=${this.handleResizePointerUp}
                @keydown=${this.handleResizeKeyDown}
              >
                <span class="resize-grip" aria-hidden="true"></span>
              </button>`
            : nothing}
        </div>
        ${activeReason
          ? html`<p part="reason" id=${this.reasonId} class="reason">
              ${activeReason}
            </p>`
          : nothing}
      </div>
    `;
  }
}

export type WarTextAreaElement = WarTextArea;

/** Registers `<war-text-area>` (or `<prefix>-text-area`). */
export function registerWarTextArea(options?: {
  prefix?: string;
  registry?: CustomElementRegistry;
}): string {
  return defineWarElement('text-area', WarTextArea, options);
}

registerWarTextArea();

declare global {
  interface HTMLElementTagNameMap {
    'war-text-area': WarTextArea;
  }
}
