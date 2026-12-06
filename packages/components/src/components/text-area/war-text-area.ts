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
  buildHighlightSegments,
  checkLineLimits,
  clampDimension,
  clampSelectionIndex,
  countLines,
  countText,
  countWords,
  DEFAULT_DEBOUNCE_MS,
  DEFAULT_ROWS,
  DEFAULT_WARN_THRESHOLD,
  enforceLineLimitsOnText,
  estimateReadingTime,
  evaluateValidatorList,
  findBlocklistMatches,
  KEYBOARD_RESIZE_STEP_PX,
  normalizeBlocklist,
  normalizeCols,
  normalizeCountMode,
  normalizeLineLimitMode,
  normalizeNonNegativeLimit,
  normalizePositiveLimit,
  normalizeResize,
  normalizeValidateOn,
  normalizeWarnThreshold,
  normalizeWrap,
  parseCssPixels,
  resolveFontFamily,
  resolveFontSize,
  resolveLabelPlacement,
  resolveLineHeight,
  resolveMaxRows,
  resolveVisibleRows,
  safeString,
  sanitizeBlocklistMatches,
  sliceTextByUnits,
  testPatternAttribute,
  type WarTextAreaEventSource,
  type WarTextAreaHighlightKind,
  type WarTextAreaHighlightRange,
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

export interface WarTextAreaValidateDetail {
  valid: boolean;
  errors: readonly string[];
  warnings: readonly string[];
  dirty: boolean;
  touched: boolean;
  pristine: boolean;
  validating: boolean;
}

export interface WarTextAreaStrings {
  textAreaField?: string;
  textAreaResizeHandle?: string;
  textAreaResizeInstructions?: string;
  textAreaReset?: string;
  textAreaFocused?: string;
  textAreaDisabled?: string;
  textAreaReadOnly?: string;
  textAreaCount?: string;
  textAreaCountLimit?: string;
  textAreaCountMinimum?: string;
  textAreaCountRuleGrapheme?: string;
  textAreaCountRuleCodepoint?: string;
  textAreaCountRuleUtf16?: string;
  textAreaCountRuleByte?: string;
  textAreaLimitNear?: string;
  textAreaLimitReached?: string;
  textAreaSoftLimitExceeded?: string;
  textAreaWordsCount?: string;
  textAreaLinesCount?: string;
  textAreaReadingTimeZero?: string;
  textAreaReadingTimeUnderMinute?: string;
  textAreaReadingTimeMinutes?: string;
  textAreaRequired?: string;
  textAreaMinLength?: string;
  textAreaMaxLines?: string;
  textAreaMaxLinesExceeded?: string;
  textAreaMaxLineLength?: string;
  textAreaMaxLineLengthExceeded?: string;
  textAreaPatternMismatch?: string;
  textAreaBlocklistFlagged?: string;
  textAreaBlocklistRemoved?: string;
  textAreaValidating?: string;
  textAreaValidationFailed?: string;
}

interface ValidationSnapshot {
  charCount: number;
  wordCount: number;
  lineCount: number;
  ruleErrors: string[];
  visibleErrors: string[];
  warnings: string[];
  highlights: { start: number; end: number; kind: WarTextAreaHighlightKind }[];
  valueMissing: boolean;
  tooShort: boolean;
  tooLong: boolean;
  patternMismatch: boolean;
  customError: boolean;
  valid: boolean;
  nearLimit: boolean;
  atHardLimit: boolean;
  overSoftLimit: boolean;
  remainingToLimit: number | undefined;
  activeLimit: number | undefined;
}

const catalog = new Messages();
let nextId = 0;

/**
 * Multi-line text input with configurable rows, auto-grow, resize handle,
 * controlled mode, programmatic control, floating label, limits, counters,
 * validation, async checks, warnings, and accessibility.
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
 * @attr {number} max-length - Maximum length enforced on input and counted in the counter.
 * @attr {boolean} show-count - Displays live character counter.
 * @attr {'grapheme' | 'codepoint' | 'utf16' | 'byte'} count-mode - Character counting unit.
 * @attr {number} warn-threshold - Fraction (`0`..`1`) or percentage of limit that triggers near-limit warning.
 * @attr {boolean} show-words - Displays live word count and reading time.
 * @attr {boolean} show-lines - Displays live logical line count.
 * @attr {boolean} required - Requires non-whitespace text for form validity.
 * @attr {number} min-length - Minimum character count required.
 * @attr {number} soft-limit - Soft character limit that warns and highlights overflow without blocking.
 * @attr {number} hard-limit - Hard character limit that blocks extra input.
 * @attr {number} max-lines - Maximum logical lines allowed.
 * @attr {number} max-line-length - Maximum characters per logical line.
 * @attr {'block' | 'flag'} line-limit-mode - Whether excess lines/line length are blocked or flagged.
 * @attr {string} pattern - Regular expression pattern matched against the whole text.
 * @attr {string} pattern-message - Custom error message when `pattern` fails.
 * @attr {string} blocklist - Comma-separated or array list of forbidden words or characters.
 * @attr {boolean} sanitize-blocklist - Removes blocklisted terms automatically instead of only flagging.
 * @attr {string} blocklist-message - Custom error message when blocklisted terms are found.
 * @attr {string} error - External error message shown below the field.
 * @attr {string} hint - Helper text shown below the field.
 * @attr {string} success - Success message shown below the field when valid.
 * @attr {string} warn - Non-blocking warning message shown below the field.
 * @attr {'input' | 'blur' | 'submit' | 'always'} validate-on - Timing rule for displaying validation errors.
 * @attr {number} debounce - Debounce delay in milliseconds for `asyncValidator`.
 * @attr {boolean} touched - True after the user blurs the textarea; cleared on `reset()`.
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
 * @fires war-text-area-validate - Fired when validation status changes. Detail: `{ valid, errors, warnings, dirty, touched, pristine, validating }`.
 * @csspart base - Outer field wrapper.
 * @csspart label - Linked `<label>` element.
 * @csspart container - Box wrapping the textarea and resize handle.
 * @csspart textarea-wrapper - Relative wrapper around the highlight backdrop and native textarea.
 * @csspart backdrop - Highlight overlay behind the textarea for overflow, pattern, and blocklist markers.
 * @csspart textarea - Native `<textarea>` element.
 * @csspart resize-handle - Interactive pointer and keyboard resize handle.
 * @csspart footer - Container below the box holding messages and counters.
 * @csspart messages - Container for error, warning, success, busy, and hint messages.
 * @csspart error - Error message text.
 * @csspart warning - Non-blocking warning message text.
 * @csspart success - Success message text.
 * @csspart hint - Helper text.
 * @csspart busy - Busy indicator during async validation.
 * @csspart counter - Character, word, line, and reading-time counters.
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
    maxLength: { type: Number, attribute: 'max-length' },
    showCount: { type: Boolean, attribute: 'show-count', reflect: true },
    countMode: { type: String, attribute: 'count-mode', reflect: true },
    warnThreshold: { type: Number, attribute: 'warn-threshold' },
    showWords: { type: Boolean, attribute: 'show-words', reflect: true },
    showLines: { type: Boolean, attribute: 'show-lines', reflect: true },
    required: { type: Boolean, reflect: true },
    minLength: { type: Number, attribute: 'min-length' },
    softLimit: { type: Number, attribute: 'soft-limit' },
    hardLimit: { type: Number, attribute: 'hard-limit' },
    maxLines: { type: Number, attribute: 'max-lines' },
    maxLineLength: { type: Number, attribute: 'max-line-length' },
    lineLimitMode: { type: String, attribute: 'line-limit-mode', reflect: true },
    pattern: { type: String },
    patternMessage: { type: String, attribute: 'pattern-message' },
    validators: { attribute: false },
    blocklist: {
      converter: {
        fromAttribute(value: string | null): readonly string[] {
          if (!value) return [];
          const trimmed = value.trim();
          if (trimmed.startsWith('[')) {
            try {
              const parsed: unknown = JSON.parse(trimmed);
              if (Array.isArray(parsed)) return parsed.map(String);
            } catch {
              // Fall back to comma-separated parsing.
            }
          }
          return trimmed
            .split(',')
            .map((part) => part.trim())
            .filter(Boolean);
        },
      },
    },
    sanitizeBlocklist: {
      type: Boolean,
      attribute: 'sanitize-blocklist',
      reflect: true,
    },
    blocklistMessage: { type: String, attribute: 'blocklist-message' },
    error: { type: String },
    hint: { type: String },
    success: { type: String },
    warn: { type: String },
    warnRules: { attribute: false },
    validateOn: { type: String, attribute: 'validate-on', reflect: true },
    asyncValidator: { attribute: false },
    debounce: { type: Number },
    touched: { type: Boolean, reflect: true },
    ariaLabel: { type: String, attribute: 'aria-label' },
    ariaLabelledby: { type: String, attribute: 'aria-labelledby' },
    locale: { type: String },
    i18n: { attribute: false },
    focused: { state: true },
    manualHeight: { state: true },
    manualWidth: { state: true },
    validating: { state: true },
    reported: { state: true },
    transientNotice: { state: true },
    asyncResult: { state: true },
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

      .container.state-error {
        border-color: var(--war-color-danger);
      }

      .container.state-warning {
        border-color: var(--war-color-warning);
      }

      .container.state-success {
        border-color: var(--war-color-success);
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

      .textarea-wrapper {
        position: relative;
        display: block;
        inline-size: 100%;
      }

      .backdrop {
        position: absolute;
        inset: 0;
        z-index: 0;
        pointer-events: none;
        overflow: hidden;
        padding-block: var(--war-text-area-padding-y, var(--war-space-sm, 0.5rem));
        padding-inline: var(--war-text-area-padding-x, var(--war-space-sm, 0.75rem));
        font-family: var(--_font-family);
        font-size: var(--_font-size);
        line-height: var(--_line-height);
        text-align: start;
        color: transparent;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        word-break: break-word;
      }

      .backdrop.wrap-off {
        white-space: pre;
        overflow-wrap: normal;
        word-break: normal;
      }

      .backdrop mark {
        color: transparent;
        border-radius: var(--war-radius-sm, 0.25rem);
      }

      .backdrop mark.hl-overflow {
        background: var(--war-color-warning-container);
        border-block-end: 2px solid var(--war-color-warning);
      }

      .backdrop mark.hl-error,
      .backdrop mark.hl-blocklist {
        background: var(--war-color-danger-container);
        border-block-end: 2px solid var(--war-color-danger);
      }

      .textarea {
        position: relative;
        z-index: 1;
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
        z-index: 2;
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

      .footer {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-start;
        justify-content: space-between;
        gap: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
      }

      .messages {
        display: flex;
        flex-direction: column;
        gap: var(--war-space-2xs, 0.125rem);
        flex: 1 1 12rem;
        min-inline-size: 0;
      }

      .message {
        display: flex;
        align-items: flex-start;
        gap: var(--war-space-xs, 0.25rem);
        margin: 0;
        font-size: var(--war-font-size-xs, 0.75rem);
        line-height: var(--war-line-height-normal, 1.4);
        text-align: start;
        overflow-wrap: anywhere;
      }

      .message-icon {
        flex: 0 0 auto;
        inline-size: 0.9rem;
        block-size: 0.9rem;
        margin-block-start: 0.125rem;
      }

      .message-error {
        color: var(--war-color-danger);
      }

      .message-warning {
        color: var(--war-color-warning);
      }

      .message-success {
        color: var(--war-color-success);
      }

      .message-hint {
        color: var(--war-color-on-surface-muted, GrayText);
      }

      .message-busy {
        color: var(--war-color-primary);
      }

      .busy-spinner {
        flex: 0 0 auto;
        inline-size: 0.85rem;
        block-size: 0.85rem;
        margin-block-start: 0.15rem;
        border: 2px solid var(--war-color-border-subtle);
        border-block-start-color: currentColor;
        border-radius: var(--war-radius-full, 9999px);
        animation: war-ta-spin 0.7s linear infinite;
      }

      @keyframes war-ta-spin {
        to {
          transform: rotate(360deg);
        }
      }

      .counter {
        display: inline-flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-xs, 0.25rem);
        margin-inline-start: auto;
        font-size: var(--war-font-size-xs, 0.75rem);
        line-height: var(--war-line-height-normal, 1.4);
        color: var(--war-color-on-surface-muted, GrayText);
        font-variant-numeric: tabular-nums;
      }

      .counter.warning {
        color: var(--war-color-warning);
        font-weight: var(--war-font-weight-semibold, 600);
      }

      .counter.danger {
        color: var(--war-color-danger);
        font-weight: var(--war-font-weight-semibold, 600);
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
        .busy-spinner {
          animation: none;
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
  declare maxLength: number | undefined;
  declare showCount: boolean;
  declare countMode: 'grapheme' | 'codepoint' | 'utf16' | 'byte';
  declare warnThreshold: number;
  declare showWords: boolean;
  declare showLines: boolean;
  declare required: boolean;
  declare minLength: number | undefined;
  declare softLimit: number | undefined;
  declare hardLimit: number | undefined;
  declare maxLines: number | undefined;
  declare maxLineLength: number | undefined;
  declare lineLimitMode: 'block' | 'flag';
  declare pattern: string;
  declare patternMessage: string;
  declare validators: readonly (
    | ((value: string) =>
        | string
        | boolean
        | null
        | undefined
        | {
            valid: boolean;
            message?: string;
            suggestion?: string;
            highlights?: readonly { start: number; end: number; label?: string }[];
          })
    | {
        id?: string;
        pattern?: string | RegExp;
        mode?: 'match' | 'forbid' | 'require';
        validate?: (value: string) =>
          | boolean
          | {
              valid: boolean;
              highlights?: readonly { start: number; end: number; label?: string }[];
            };
        message: string;
        suggestion?: string;
      }
  )[];
  declare blocklist: readonly string[] | string;
  declare sanitizeBlocklist: boolean;
  declare blocklistMessage: string;
  declare error: string;
  declare hint: string;
  declare success: string;
  declare warn: string;
  declare warnRules: readonly (
    | ((value: string) =>
        | string
        | boolean
        | null
        | undefined
        | {
            valid: boolean;
            message?: string;
            suggestion?: string;
            highlights?: readonly { start: number; end: number; label?: string }[];
          })
    | {
        id?: string;
        pattern?: string | RegExp;
        mode?: 'match' | 'forbid' | 'require';
        validate?: (value: string) =>
          | boolean
          | {
              valid: boolean;
              highlights?: readonly { start: number; end: number; label?: string }[];
            };
        message: string;
        suggestion?: string;
      }
  )[];
  declare validateOn: 'input' | 'blur' | 'submit' | 'always';
  declare asyncValidator:
    | ((
        value: string,
        signal: AbortSignal,
      ) => Promise<
        | string
        | boolean
        | null
        | undefined
        | {
            valid: boolean;
            message?: string;
            suggestion?: string;
            highlights?: readonly { start: number; end: number; label?: string }[];
          }
      >)
    | undefined;
  declare debounce: number;
  declare touched: boolean;
  declare ariaLabel: string | null;
  declare ariaLabelledby: string | null;
  declare locale: string;
  declare i18n: WarTextAreaStrings | undefined;

  private declare focused: boolean;
  private declare manualHeight: number | undefined;
  private declare manualWidth: number | undefined;
  private declare validating: boolean;
  private declare reported: boolean;
  private declare transientNotice: string;
  private declare asyncResult:
    | {
        valid: boolean;
        message?: string;
        suggestion?: string;
        highlights?: readonly WarTextAreaHighlightRange[];
      }
    | undefined;

  private readonly textareaId = `war-text-area-${++nextId}`;
  private readonly reasonId = `${this.textareaId}-reason`;
  private readonly errorId = `${this.textareaId}-error`;
  private readonly warningId = `${this.textareaId}-warning`;
  private readonly successId = `${this.textareaId}-success`;
  private readonly hintId = `${this.textareaId}-hint`;
  private readonly busyId = `${this.textareaId}-busy`;
  private readonly counterId = `${this.textareaId}-counter`;
  private readonly internals: ElementInternals | undefined;
  private readonly live: LiveRegionController;
  private committedValue = '';
  private initializedDefault = false;
  private isComposing = false;
  private pendingFocus: FocusOptions | undefined;
  private savedSelection: { start: number; end: number } | undefined;
  private lastReportedSelection: { start: number; end: number } | undefined;
  private resizeObserver: ResizeObserver | undefined;
  private asyncTimer: ReturnType<typeof setTimeout> | undefined;
  private asyncController: AbortController | undefined;
  private asyncRequestId = 0;
  private lastLimitState: 'ok' | 'near' | 'at' | 'over' = 'ok';
  private lastAnnouncedError = '';
  private lastAnnouncedWarning = '';
  private lastValidateKey = '';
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
    this.maxLength = undefined;
    this.showCount = false;
    this.countMode = 'grapheme';
    this.warnThreshold = DEFAULT_WARN_THRESHOLD;
    this.showWords = false;
    this.showLines = false;
    this.required = false;
    this.minLength = undefined;
    this.softLimit = undefined;
    this.hardLimit = undefined;
    this.maxLines = undefined;
    this.maxLineLength = undefined;
    this.lineLimitMode = 'block';
    this.pattern = '';
    this.patternMessage = '';
    this.validators = [];
    this.blocklist = [];
    this.sanitizeBlocklist = false;
    this.blocklistMessage = '';
    this.error = '';
    this.hint = '';
    this.success = '';
    this.warn = '';
    this.warnRules = [];
    this.validateOn = 'input';
    this.asyncValidator = undefined;
    this.debounce = DEFAULT_DEBOUNCE_MS;
    this.touched = false;
    this.ariaLabel = null;
    this.ariaLabelledby = null;
    this.locale = '';
    this.i18n = undefined;
    this.focused = false;
    this.manualHeight = undefined;
    this.manualWidth = undefined;
    this.validating = false;
    this.reported = false;
    this.transientNotice = '';
    this.asyncResult = undefined;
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

  /** Whether the current value matches `defaultValue`. */
  get pristine(): boolean {
    return !this.dirty;
  }

  /** Form validity state exposed through ElementInternals. */
  get validity(): ValidityState | undefined {
    return this.internals?.validity;
  }

  /** Current validation message exposed through ElementInternals. */
  get validationMessage(): string {
    return this.internals?.validationMessage ?? '';
  }

  private get textareaElement(): HTMLTextAreaElement | null {
    return this.shadowRoot?.querySelector('textarea') ?? null;
  }

  private get backdropElement(): HTMLElement | null {
    return this.shadowRoot?.querySelector('[part="backdrop"]') ?? null;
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
    this.syncHostFlags();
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

  override disconnectedCallback(): void {
    this.cancelAsyncValidation();
    super.disconnectedCallback();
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
    this.syncFormValidity(this.computeValidationState());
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
    if (changed.has('asyncValidator') && !this.asyncValidator) {
      this.cancelAsyncValidation();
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
    this.syncBackdropScroll();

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

    const validation = this.computeValidationState();
    this.syncHostFlags();
    this.syncFormValidity(validation);
    this.emitValidationIfChanged(validation);
    this.announceValidationChanges(validation);
  }

  /** Native form reset callback. */
  formResetCallback(): void {
    this.reset();
  }

  /** Checks validity against all validation rules without showing UI feedback. */
  checkValidity(): boolean {
    const snapshot = this.computeValidationState();
    this.syncFormValidity(snapshot);
    return snapshot.valid;
  }

  /** Checks validity, reveals error messages immediately, and focuses if invalid. */
  reportValidity(): boolean {
    this.reported = true;
    const snapshot = this.computeValidationState();
    this.syncFormValidity(snapshot);
    this.announceValidationChanges(snapshot);
    if (!snapshot.valid && !this.disabled) {
      this.focusTextarea(undefined, false);
    }
    return snapshot.valid;
  }

  /**
   * Restores `value` to `defaultValue`, clears `touched` and `reported`,
   * cancels pending async checks, raises one change event when the value
   * changes, and announces the reset to assistive technology.
   */
  reset(): void {
    const next = safeString(this.defaultValue) ?? '';
    const previous = this.value;
    const changed = next !== previous;

    this.cancelAsyncValidation();
    this.touched = false;
    this.reported = false;
    this.transientNotice = '';
    this.lastLimitState = 'ok';
    this.lastAnnouncedError = '';
    this.lastAnnouncedWarning = '';
    this.value = next;
    this.committedValue = next;

    const textarea = this.textareaElement;
    if (textarea) textarea.value = next;
    this.syncFormValue();
    this.syncHostFlags();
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

    this.transientNotice = '';
    this.value = valid;
    this.committedValue = valid;
    const textarea = this.textareaElement;
    if (textarea) textarea.value = valid;
    this.syncFormValue();
    this.syncHostFlags();
    if (this.autoGrow) this.syncAutoGrow();
    if (this.asyncValidator) this.scheduleAsyncValidation(valid);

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
    this.syncBackdropScroll();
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

  private syncHostFlags(): void {
    this.toggleAttribute('data-dirty', this.dirty);
    this.toggleAttribute('data-pristine', this.pristine);
    this.toggleAttribute('data-touched', this.touched);
    const states = this.internals?.states;
    if (!states) return;
    try {
      if (this.dirty) states.add('dirty');
      else states.delete('dirty');
      if (this.pristine) states.add('pristine');
      else states.delete('pristine');
      if (this.touched) states.add('touched');
      else states.delete('touched');
    } catch {
      // Some environments do not support CustomStateSet mutations.
    }
  }

  private syncFormValidity(snapshot: ValidationSnapshot): void {
    if (!this.internals) return;
    if (this.disabled) {
      this.internals.setValidity({});
      return;
    }
    const anchor = this.textareaElement ?? undefined;
    if (snapshot.valid) {
      this.internals.setValidity({});
      return;
    }
    const message =
      snapshot.ruleErrors[0] ?? this.t('textAreaPatternMismatch');
    this.internals.setValidity(
      {
        valueMissing: snapshot.valueMissing,
        tooShort: snapshot.tooShort,
        tooLong: snapshot.tooLong,
        patternMismatch: snapshot.patternMismatch,
        customError: snapshot.customError,
      },
      message,
      anchor,
    );
  }

  private computeValidationState(): ValidationSnapshot {
    const locale = this.activeLocale();
    const mode = normalizeCountMode(this.countMode);
    const charCount = countText(this.value, mode, locale);
    const wordCount = this.showWords ? countWords(this.value, locale) : 0;
    const lineCount =
      this.showLines || this.maxLines !== undefined
        ? countLines(this.value)
        : 0;

    const softLim = normalizeNonNegativeLimit(this.softLimit);
    const hardLim =
      normalizeNonNegativeLimit(this.hardLimit) ??
      normalizeNonNegativeLimit(this.maxLength);
    const minLen = normalizeNonNegativeLimit(this.minLength);
    const maxLinesLim = normalizePositiveLimit(this.maxLines);
    const maxLineLenLim = normalizePositiveLimit(this.maxLineLength);
    const lineMode = normalizeLineLimitMode(this.lineLimitMode);
    const threshold = normalizeWarnThreshold(this.warnThreshold);

    const ruleErrors: string[] = [];
    const warnings: string[] = [];
    const highlights: {
      start: number;
      end: number;
      kind: WarTextAreaHighlightKind;
    }[] = [];

    let valueMissing = false;
    let tooShort = false;
    let tooLong = false;
    let patternMismatch = false;
    let customError = false;

    const externalError = this.error.trim();
    if (externalError) {
      ruleErrors.push(externalError);
      customError = true;
    }

    if (this.required && this.value.trim().length === 0) {
      valueMissing = true;
      ruleErrors.push(this.t('textAreaRequired'));
    } else if (
      minLen !== undefined &&
      minLen > 0 &&
      this.value.length > 0 &&
      (this.value.trim().length === 0 || charCount < minLen)
    ) {
      tooShort = true;
      const effectiveCount =
        this.value.trim().length === 0 ? 0 : charCount;
      ruleErrors.push(
        this.t('textAreaMinLength', { min: minLen, count: effectiveCount }),
      );
    }

    if (hardLim !== undefined && charCount > hardLim) {
      tooLong = true;
      ruleErrors.push(this.t('textAreaLimitReached', { max: hardLim }));
    }

    if (maxLinesLim !== undefined || maxLineLenLim !== undefined) {
      const lineCheck = checkLineLimits(
        this.value,
        maxLinesLim,
        maxLineLenLim,
        mode,
        locale,
      );
      if (lineCheck.exceededLines && maxLinesLim !== undefined) {
        const msg = this.t('textAreaMaxLinesExceeded', {
          max: maxLinesLim,
          count: lineCheck.lineCount,
        });
        if (lineMode === 'flag') {
          customError = true;
          ruleErrors.push(msg);
        }
      }
      if (
        lineCheck.firstOverlongLine !== undefined &&
        maxLineLenLim !== undefined
      ) {
        const msg = this.t('textAreaMaxLineLengthExceeded', {
          line: lineCheck.firstOverlongLine,
          max: maxLineLenLim,
        });
        if (lineMode === 'flag') {
          customError = true;
          ruleErrors.push(msg);
        }
      }
    }

    if (
      this.pattern &&
      this.value.length > 0 &&
      !testPatternAttribute(this.value, this.pattern)
    ) {
      patternMismatch = true;
      ruleErrors.push(
        this.patternMessage.trim() || this.t('textAreaPatternMismatch'),
      );
    }

    if (Array.isArray(this.validators) && this.validators.length > 0) {
      const evaluated = evaluateValidatorList(
        this.value,
        this.validators,
        this.t('textAreaPatternMismatch'),
      );
      if (evaluated.messages.length > 0) {
        customError = true;
        ruleErrors.push(...evaluated.messages);
      }
      for (const range of evaluated.highlights) {
        highlights.push({ ...range, kind: 'error' });
      }
    }

    const blockTerms = normalizeBlocklist(this.blocklist);
    if (blockTerms.length > 0 && !this.sanitizeBlocklist) {
      const matches = findBlocklistMatches(this.value, blockTerms, locale);
      if (matches.length > 0) {
        customError = true;
        ruleErrors.push(
          this.blocklistMessage.trim() ||
            this.t('textAreaBlocklistFlagged', { count: matches.length }),
        );
        for (const match of matches) {
          highlights.push({
            start: match.start,
            end: match.end,
            kind: 'blocklist',
          });
        }
      }
    }

    if (this.asyncResult && !this.asyncResult.valid) {
      customError = true;
      ruleErrors.push(
        this.asyncResult.message?.trim() || this.t('textAreaPatternMismatch'),
      );
      for (const range of this.asyncResult.highlights ?? []) {
        highlights.push({ ...range, kind: 'error' });
      }
    }

    // Warnings & soft checks (never block validity)
    if (this.warn.trim()) {
      warnings.push(this.warn.trim());
    }

    const overSoftLimit = softLim !== undefined && charCount > softLim;
    if (overSoftLimit && softLim !== undefined) {
      warnings.push(
        this.t('textAreaSoftLimitExceeded', {
          over: charCount - softLim,
          count: charCount,
          max: softLim,
        }),
      );
      const { splitIndex } = sliceTextByUnits(
        this.value,
        softLim,
        mode,
        locale,
      );
      if (splitIndex < this.value.length) {
        highlights.push({
          start: splitIndex,
          end: this.value.length,
          kind: 'overflow',
        });
      }
    }

    if (Array.isArray(this.warnRules) && this.warnRules.length > 0) {
      const evaluatedWarns = evaluateValidatorList(
        this.value,
        this.warnRules,
        '',
      );
      for (let i = 0; i < evaluatedWarns.messages.length; i += 1) {
        const msg = evaluatedWarns.messages[i]!;
        const sug = evaluatedWarns.suggestions[i];
        warnings.push(sug ? `${msg} ${sug}` : msg);
      }
    }

    if (this.transientNotice) {
      warnings.push(this.transientNotice);
    }

    const timing = normalizeValidateOn(this.validateOn);
    const shouldShowRuleErrors =
      timing === 'always' ||
      this.reported ||
      (timing === 'blur' && this.touched) ||
      (timing === 'input' && (this.dirty || this.touched));

    const visibleErrors: string[] = [];
    if (externalError) visibleErrors.push(externalError);
    if (this.asyncResult && !this.asyncResult.valid) {
      const asyncMsg =
        this.asyncResult.message?.trim() || this.t('textAreaPatternMismatch');
      if (!visibleErrors.includes(asyncMsg)) visibleErrors.push(asyncMsg);
    }
    if (shouldShowRuleErrors) {
      for (const err of ruleErrors) {
        if (!visibleErrors.includes(err)) visibleErrors.push(err);
      }
    }

    const activeLimit = softLim ?? hardLim;
    const remainingToLimit =
      activeLimit !== undefined ? activeLimit - charCount : undefined;
    const atHardLimit = hardLim !== undefined && charCount >= hardLim;
    const nearLimit =
      activeLimit !== undefined &&
      activeLimit > 0 &&
      charCount >= Math.ceil(activeLimit * threshold) &&
      charCount <= activeLimit &&
      !overSoftLimit;

    return {
      charCount,
      wordCount,
      lineCount,
      ruleErrors,
      visibleErrors,
      warnings,
      highlights,
      valueMissing,
      tooShort,
      tooLong,
      patternMismatch,
      customError,
      valid: ruleErrors.length === 0,
      nearLimit,
      atHardLimit,
      overSoftLimit,
      remainingToLimit,
      activeLimit,
    };
  }

  private emitValidationIfChanged(snapshot: ValidationSnapshot): void {
    const key = JSON.stringify([
      snapshot.valid,
      snapshot.visibleErrors,
      snapshot.warnings,
      this.dirty,
      this.touched,
      this.validating,
    ]);
    if (key === this.lastValidateKey) return;
    this.lastValidateKey = key;
    this.emit<WarTextAreaValidateDetail>('text-area-validate', {
      valid: snapshot.valid,
      errors: snapshot.visibleErrors,
      warnings: snapshot.warnings,
      dirty: this.dirty,
      touched: this.touched,
      pristine: this.pristine,
      validating: this.validating,
    });
  }

  private announceValidationChanges(snapshot: ValidationSnapshot): void {
    if (!this.isConnected) return;

    const nextLimitState: 'ok' | 'near' | 'at' | 'over' = snapshot.overSoftLimit
      ? 'over'
      : snapshot.atHardLimit
        ? 'at'
        : snapshot.nearLimit
          ? 'near'
          : 'ok';

    if (
      nextLimitState !== this.lastLimitState &&
      snapshot.activeLimit !== undefined
    ) {
      this.lastLimitState = nextLimitState;
      if (nextLimitState === 'over' && this.softLimit !== undefined) {
        this.live.announce(
          this.t('textAreaSoftLimitExceeded', {
            over: snapshot.charCount - this.softLimit,
            count: snapshot.charCount,
            max: this.softLimit,
          }),
        );
      } else if (nextLimitState === 'at') {
        this.live.announce(
          this.t('textAreaLimitReached', { max: snapshot.activeLimit }),
        );
      } else if (
        nextLimitState === 'near' &&
        snapshot.remainingToLimit !== undefined
      ) {
        this.live.announce(
          this.t('textAreaLimitNear', {
            remaining: Math.max(0, snapshot.remainingToLimit),
            max: snapshot.activeLimit,
          }),
        );
      }
    }

    const currentError = snapshot.visibleErrors[0] ?? '';
    if (currentError && currentError !== this.lastAnnouncedError) {
      this.lastAnnouncedError = currentError;
      this.live.announce(currentError);
    } else if (!currentError) {
      this.lastAnnouncedError = '';
    }

    const currentWarning = snapshot.warnings[0] ?? '';
    if (currentWarning && currentWarning !== this.lastAnnouncedWarning) {
      this.lastAnnouncedWarning = currentWarning;
      if (!currentError) this.live.announce(currentWarning);
    } else if (!currentWarning) {
      this.lastAnnouncedWarning = '';
    }
  }

  private scheduleAsyncValidation(targetValue: string): void {
    this.cancelAsyncValidation();
    const validator = this.asyncValidator;
    if (!validator) return;

    const reqId = ++this.asyncRequestId;
    const delay =
      typeof this.debounce === 'number' && Number.isFinite(this.debounce)
        ? Math.max(0, this.debounce)
        : DEFAULT_DEBOUNCE_MS;

    this.asyncTimer = setTimeout(() => {
      this.asyncTimer = undefined;
      if (!this.isConnected || reqId !== this.asyncRequestId) return;
      const activeValidator = this.asyncValidator;
      if (!activeValidator) return;

      const controller = new AbortController();
      this.asyncController = controller;
      this.validating = true;
      this.live.announce(this.t('textAreaValidating'));

      void Promise.resolve(activeValidator(targetValue, controller.signal))
        .then((outcome) => {
          if (
            !this.isConnected ||
            reqId !== this.asyncRequestId ||
            controller.signal.aborted
          ) {
            return;
          }
          if (outcome === true || outcome === null || outcome === undefined) {
            this.asyncResult = { valid: true };
          } else if (outcome === false) {
            this.asyncResult = {
              valid: false,
              message: this.t('textAreaPatternMismatch'),
            };
          } else if (typeof outcome === 'string') {
            this.asyncResult = outcome.trim()
              ? { valid: false, message: outcome }
              : { valid: true };
          } else {
            this.asyncResult = outcome;
          }
          this.validating = false;
        })
        .catch((err: unknown) => {
          if (
            !this.isConnected ||
            reqId !== this.asyncRequestId ||
            controller.signal.aborted
          ) {
            return;
          }
          if (err instanceof DOMException && err.name === 'AbortError') return;
          this.asyncResult = {
            valid: false,
            message: this.t('textAreaValidationFailed'),
          };
          this.validating = false;
        });
    }, delay);
  }

  private cancelAsyncValidation(): void {
    this.asyncRequestId += 1;
    if (this.asyncTimer !== undefined) {
      clearTimeout(this.asyncTimer);
      this.asyncTimer = undefined;
    }
    if (this.asyncController) {
      this.asyncController.abort();
      this.asyncController = undefined;
    }
    this.validating = false;
    this.asyncResult = undefined;
  }

  private syncBackdropScroll(): void {
    const textarea = this.textareaElement;
    const backdrop = this.backdropElement;
    if (!textarea || !backdrop) return;
    backdrop.scrollTop = textarea.scrollTop;
    backdrop.scrollLeft = textarea.scrollLeft;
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

  private handleTextareaScroll = (): void => {
    this.syncBackdropScroll();
  };

  private processUserInput(textarea: HTMLTextAreaElement): void {
    const locale = this.activeLocale();
    const mode = normalizeCountMode(this.countMode);
    let proposed = textarea.value;
    const previous = this.value;
    let caretStart = textarea.selectionStart;
    let caretEnd = textarea.selectionEnd;
    let notice = '';

    // 1. Line limits (block mode)
    const maxLinesLim = normalizePositiveLimit(this.maxLines);
    const maxLineLenLim = normalizePositiveLimit(this.maxLineLength);
    if (
      normalizeLineLimitMode(this.lineLimitMode) === 'block' &&
      (maxLinesLim !== undefined || maxLineLenLim !== undefined)
    ) {
      const enforced = enforceLineLimitsOnText(
        proposed,
        maxLinesLim,
        maxLineLenLim,
        mode,
        locale,
      );
      if (enforced.linesTruncated && maxLinesLim !== undefined) {
        proposed = enforced.text;
        notice = this.t('textAreaMaxLines', { max: maxLinesLim });
      } else if (enforced.lineLengthTruncated && maxLineLenLim !== undefined) {
        proposed = enforced.text;
        notice = this.t('textAreaMaxLineLength', { max: maxLineLenLim });
      }
    }

    // 2. Blocklist sanitisation
    const blockTerms = normalizeBlocklist(this.blocklist);
    if (this.sanitizeBlocklist && blockTerms.length > 0) {
      const matches = findBlocklistMatches(proposed, blockTerms, locale);
      if (matches.length > 0) {
        proposed = sanitizeBlocklistMatches(proposed, matches);
        let removedBeforeStart = 0;
        let removedBeforeEnd = 0;
        for (const m of matches) {
          if (m.end <= caretStart) removedBeforeStart += m.end - m.start;
          else if (m.start < caretStart)
            removedBeforeStart += caretStart - m.start;
          if (m.end <= caretEnd) removedBeforeEnd += m.end - m.start;
          else if (m.start < caretEnd) removedBeforeEnd += caretEnd - m.start;
        }
        caretStart = Math.max(0, caretStart - removedBeforeStart);
        caretEnd = Math.max(caretStart, caretEnd - removedBeforeEnd);
        notice = this.t('textAreaBlocklistRemoved', { count: matches.length });
      }
    }

    // 3. Hard character limit (hardLimit takes precedence over maxLength)
    const effectiveHardLimit =
      normalizeNonNegativeLimit(this.hardLimit) ??
      normalizeNonNegativeLimit(this.maxLength);
    if (
      effectiveHardLimit !== undefined &&
      countText(proposed, mode, locale) > effectiveHardLimit
    ) {
      proposed = sliceTextByUnits(
        proposed,
        effectiveHardLimit,
        mode,
        locale,
      ).sliced;
      caretStart = clampSelectionIndex(caretStart, proposed.length);
      caretEnd = clampSelectionIndex(caretEnd, proposed.length);
      this.live.announce(
        this.t('textAreaLimitReached', { max: effectiveHardLimit }),
      );
    }

    caretStart = clampSelectionIndex(caretStart, proposed.length);
    caretEnd = clampSelectionIndex(caretEnd, proposed.length);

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
        if (textarea.value !== proposed) textarea.value = proposed;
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

    this.transientNotice = notice;
    this.value = proposed;
    if (textarea.value !== proposed) {
      textarea.value = proposed;
    }
    this.savedSelection = { start: caretStart, end: caretEnd };
    this.applySelectionToElement(caretStart, caretEnd);
    this.syncFormValue();
    this.syncHostFlags();
    if (this.autoGrow) this.syncAutoGrow();
    if (this.asyncValidator) this.scheduleAsyncValidation(proposed);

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
    this.touched = true;
    this.syncHostFlags();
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
      width !== undefined
        ? clampDimension(width, minW ?? 80, maxW)
        : this.manualWidth;
    const nextHeight =
      height !== undefined
        ? clampDimension(height, minH ?? 48, maxH)
        : this.manualHeight;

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
      mode === 'horizontal' || mode === 'both'
        ? drag.startWidth + dx
        : undefined;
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

  private renderStatusIcon(kind: 'error' | 'warning' | 'success') {
    if (kind === 'error') {
      return html`<svg
        class="message-icon"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        aria-hidden="true"
      >
        <circle cx="8" cy="8" r="6.5"></circle>
        <line x1="8" y1="4.75" x2="8" y2="8.75"></line>
        <circle cx="8" cy="11.25" r="0.6" fill="currentColor"></circle>
      </svg>`;
    }
    if (kind === 'warning') {
      return html`<svg
        class="message-icon"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        aria-hidden="true"
      >
        <path d="M8 2.25 14.25 13.25H1.75Z"></path>
        <line x1="8" y1="6.25" x2="8" y2="9.5"></line>
        <circle cx="8" cy="11.5" r="0.55" fill="currentColor"></circle>
      </svg>`;
    }
    return html`<svg
      class="message-icon"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      aria-hidden="true"
    >
      <circle cx="8" cy="8" r="6.5"></circle>
      <polyline points="5.25 8.25 7.25 10.25 11 6"></polyline>
    </svg>`;
  }

  private countRuleLabel(): string {
    const mode = normalizeCountMode(this.countMode);
    if (mode === 'codepoint') return this.t('textAreaCountRuleCodepoint');
    if (mode === 'utf16') return this.t('textAreaCountRuleUtf16');
    if (mode === 'byte') return this.t('textAreaCountRuleByte');
    return this.t('textAreaCountRuleGrapheme');
  }

  private renderCounter(snapshot: ValidationSnapshot) {
    const hasCounter = this.showCount || this.showWords || this.showLines;
    if (!hasCounter) return nothing;

    const parts: string[] = [];
    const minLen = normalizeNonNegativeLimit(this.minLength);

    if (this.showCount) {
      if (snapshot.activeLimit !== undefined) {
        parts.push(
          this.t('textAreaCountLimit', {
            count: snapshot.charCount,
            max: snapshot.activeLimit,
          }),
        );
      } else if (minLen !== undefined && minLen > 0) {
        parts.push(
          this.t('textAreaCountMinimum', {
            count: snapshot.charCount,
            min: minLen,
          }),
        );
      } else {
        parts.push(this.t('textAreaCount', { count: snapshot.charCount }));
      }
    }

    if (this.showWords) {
      parts.push(this.t('textAreaWordsCount', { count: snapshot.wordCount }));
      const reading = estimateReadingTime(snapshot.wordCount);
      if (reading.bucket === 'zero') {
        parts.push(this.t('textAreaReadingTimeZero'));
      } else if (reading.bucket === 'under-one') {
        parts.push(this.t('textAreaReadingTimeUnderMinute'));
      } else {
        parts.push(
          this.t('textAreaReadingTimeMinutes', { minutes: reading.minutes }),
        );
      }
    }

    if (this.showLines) {
      parts.push(this.t('textAreaLinesCount', { count: snapshot.lineCount }));
    }

    const counterTone =
      snapshot.overSoftLimit || snapshot.atHardLimit
        ? 'danger'
        : snapshot.nearLimit
          ? 'warning'
          : '';
    const ruleNote = this.showCount ? this.countRuleLabel() : '';
    const accessibleSummary = [parts.join(' · '), ruleNote]
      .filter(Boolean)
      .join('. ');

    return html`<div
      part="counter"
      id=${this.counterId}
      class=${['counter', counterTone].filter(Boolean).join(' ')}
      title=${ruleNote || nothing}
      aria-label=${accessibleSummary}
    >
      ${parts.join(' · ')}
    </div>`;
  }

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

    const validation = this.computeValidationState();
    const hasVisibleError = validation.visibleErrors.length > 0;
    const hasWarning = validation.warnings.length > 0;
    const successText = !hasVisibleError ? this.success.trim() : '';
    const hintText = this.hint.trim();
    const hasCounter = this.showCount || this.showWords || this.showLines;
    const hasFooterMessages =
      hasVisibleError ||
      hasWarning ||
      Boolean(successText) ||
      Boolean(hintText) ||
      this.validating;

    const containerStateClass = hasVisibleError
      ? 'state-error'
      : hasWarning
        ? 'state-warning'
        : successText
          ? 'state-success'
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

    const sharedTypographyVars = [
      `--_min-rows:${visibleRows}`,
      `--_font-family:${fontFamilyCss}`,
      `--_font-size:${fontSizeCss}`,
      `--_line-height:${lineHeightCss}`,
      `--_line-height-factor:${lineHeightFactor}`,
    ];

    const textareaStyles = [
      ...sharedTypographyVars,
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

    const backdropStyles = sharedTypographyVars.join(';');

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

    const describedByIds = [
      activeReason ? this.reasonId : '',
      hasVisibleError ? this.errorId : '',
      hasWarning ? this.warningId : '',
      successText ? this.successId : '',
      hintText ? this.hintId : '',
      this.validating ? this.busyId : '',
      hasCounter ? this.counterId : '',
    ]
      .filter(Boolean)
      .join(' ');

    const highlightSegments =
      validation.highlights.length > 0
        ? buildHighlightSegments(this.value, validation.highlights)
        : [];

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
            containerStateClass,
          ]
            .filter(Boolean)
            .join(' ')}
          style=${containerStyles}
        >
          ${placement !== 'above' ? labelTemplate : nothing}
          <div part="textarea-wrapper" class="textarea-wrapper">
            ${highlightSegments.length > 0
              ? html`<div
                  part="backdrop"
                  class=${`backdrop ${wrapMode === 'off' ? 'wrap-off' : ''}`}
                  style=${backdropStyles}
                  aria-hidden="true"
                >
                  ${highlightSegments.map((seg) =>
                    seg.kind
                      ? html`<mark class=${`hl-${seg.kind}`}>${seg.text}</mark>`
                      : seg.text,
                  )}${this.value.endsWith('\n') ? '\u200b' : ''}
                </div>`
              : nothing}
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
              ?required=${this.required}
              aria-label=${computedAriaLabel}
              aria-labelledby=${this.ariaLabelledby || nothing}
              aria-describedby=${describedByIds || nothing}
              aria-invalid=${hasVisibleError ? 'true' : nothing}
              aria-busy=${this.validating ? 'true' : nothing}
              aria-readonly=${this.readOnly ? 'true' : nothing}
              aria-multiline="true"
              .value=${this.value}
              @input=${this.handleInput}
              @change=${this.handleChange}
              @focus=${this.handleFocus}
              @blur=${this.handleBlur}
              @scroll=${this.handleTextareaScroll}
              @select=${this.handleSelectionActivity}
              @keyup=${this.handleSelectionActivity}
              @mouseup=${this.handleSelectionActivity}
              @compositionstart=${this.handleCompositionStart}
              @compositionend=${this.handleCompositionEnd}
            ></textarea>
          </div>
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
        ${hasFooterMessages || hasCounter
          ? html`<div part="footer" class="footer">
              ${hasFooterMessages
                ? html`<div part="messages" class="messages">
                    ${this.validating
                      ? html`<p
                          part="busy"
                          id=${this.busyId}
                          class="message message-busy"
                        >
                          <span
                            class="busy-spinner"
                            aria-hidden="true"
                          ></span>
                          <span>${this.t('textAreaValidating')}</span>
                        </p>`
                      : nothing}
                    ${hasVisibleError
                      ? html`<p
                          part="error"
                          id=${this.errorId}
                          class="message message-error"
                        >
                          ${this.renderStatusIcon('error')}
                          <span>${validation.visibleErrors[0]}</span>
                        </p>`
                      : nothing}
                    ${hasWarning
                      ? html`<p
                          part="warning"
                          id=${this.warningId}
                          class="message message-warning"
                        >
                          ${this.renderStatusIcon('warning')}
                          <span>${validation.warnings[0]}</span>
                        </p>`
                      : nothing}
                    ${successText
                      ? html`<p
                          part="success"
                          id=${this.successId}
                          class="message message-success"
                        >
                          ${this.renderStatusIcon('success')}
                          <span>${successText}</span>
                        </p>`
                      : nothing}
                    ${hintText
                      ? html`<p
                          part="hint"
                          id=${this.hintId}
                          class="message message-hint"
                        >
                          ${hintText}
                        </p>`
                      : nothing}
                  </div>`
                : nothing}
              ${this.renderCounter(validation)}
            </div>`
          : nothing}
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
