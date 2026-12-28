import { type PropertyDeclarations } from 'lit';
import { DateTimePickerLabelsPropertiesBase } from './date-time-picker-base-labels-properties.js';

/** Declares the meridiem, input and autocomplete properties of the date-time picker. */
export class DateTimePickerInputPropertiesBase extends DateTimePickerLabelsPropertiesBase {
  static override properties: PropertyDeclarations = {
    listInterval: { type: Number, attribute: 'list-interval' },
    listStart: { attribute: 'list-start' },
    listEnd: { attribute: 'list-end' },
    durationFrom: { attribute: 'duration-from' },
    meridiemLabels: { attribute: false },
    meridiemParseAliases: { attribute: false },
    meridiemPosition: { attribute: 'meridiem-position' },
    editFormat: { attribute: 'edit-format' },
    editFocused: { state: true },
    parseAnyDigits: { type: Boolean, attribute: 'parse-any-digits' },
    nowFallback: { attribute: 'now-fallback' },
    timePanelPosition: { attribute: 'time-panel-position' },
    showChips: { type: Boolean, attribute: 'show-chips' },
    chipLimit: { type: Number, attribute: 'chip-limit' },
    chipText: { attribute: false },
    autoAdvanceToTime: { type: Boolean, attribute: 'auto-advance-to-time' },
    showTabValues: { type: Boolean, attribute: 'show-tab-values' },
    showInput: { type: Boolean, attribute: 'show-input' },
    mobilePresentation: { attribute: 'mobile-presentation' },
    showModeSwitcher: { type: Boolean, attribute: 'show-mode-switcher' },
    coerceOnModeChange: { attribute: 'coerce-on-mode-change' },
    allowTyping: { type: Boolean, attribute: 'allow-typing' },
    inputMode: { attribute: 'input-mode' },
    formatHint: { attribute: 'format-hint' },
    showFormatHint: { type: Boolean, attribute: 'show-format-hint' },
    hintPosition: { attribute: 'hint-position' },
    clearButtonVisibility: { attribute: 'clear-button-visibility' },
    clearButtonLabel: { attribute: 'clear-button-label' },
    autoAdvance: { type: Boolean, attribute: 'auto-advance' },
    tabNavigatesSegments: {
      type: Boolean,
      attribute: 'tab-navigates-segments',
    },
    separatorAdvances: { type: Boolean, attribute: 'separator-advances' },
    openWhenReadonly: { type: Boolean, attribute: 'open-when-readonly' },
    segmentWrap: { attribute: 'segment-wrap' },
    pageStep: { attribute: false },
    snapTypedToStep: { attribute: 'snap-typed-to-step' },
    clearAllShortcut: { attribute: 'clear-all-shortcut' },
    allowPartialOnBlur: { type: Boolean, attribute: 'allow-partial-on-blur' },
    parseFormats: { attribute: false },
    parse: { attribute: false },
    twoDigitYear: { attribute: 'two-digit-year' },
    twoDigitYearPivot: { type: Number, attribute: 'two-digit-year-pivot' },
    yearWindow: { attribute: false },
    pasteMode: { attribute: 'paste-mode' },
    inputEditable: { type: Boolean, attribute: 'input-editable' },
    openOnInputClick: { type: Boolean, attribute: 'open-on-input-click' },
    openOnKey: { type: Boolean, attribute: 'open-on-key' },
    commitTriggers: {
      attribute: 'commit-triggers',
      converter: {
        fromAttribute: (value: string | null) =>
          value === null
            ? undefined
            : value
                .split(',')
                .map((s) => s.trim())
                .filter((s) => s !== ''),
        toAttribute: (value: unknown) =>
          Array.isArray(value) ? value.join(',') : null,
      },
    },
    invalidOnBlur: { attribute: 'invalid-on-blur' },
    errorMessage: { attribute: 'error-message' },
    escapeReverts: { type: Boolean, attribute: 'escape-reverts' },
    inputModeHint: { attribute: 'input-mode-hint' },
    enterKeyHint: { attribute: 'enterkeyhint' },
    autocomplete: {},
  };

  /** Text for AM and PM instead of the locale's. */
  declare meridiemLabels: { am: string; pm: string } | undefined;

  /** Extra words accepted for AM and PM when typing. */
  declare meridiemParseAliases:
    Partial<Record<'am' | 'pm', string[]>> | undefined;

  /** Puts AM/PM before or after the time; `auto` keeps the locale's order. */
  declare meridiemPosition: 'auto' | 'before' | 'after' | undefined;

  /** Pattern of the text while the field has focus; `format` otherwise. */
  declare editFormat: string | undefined;

  declare protected editFocused: boolean;

  /** Typed digits of any numbering system (and fullwidth) are read, not only `numberingSystem`. */
  declare parseAnyDigits: boolean | undefined;

  /** `nearest` moves a blocked Now to the closest allowed time; `none` disables the button. */
  declare nowFallback: 'none' | 'nearest';

  /** Minutes between slots of the `list` time view. */
  declare listInterval: number;

  declare listStart: string | undefined;

  declare listEnd: string | undefined;

  /** `HH:mm` reference: each list slot shows its duration from it. */
  declare durationFrom: string | undefined;

  /** Whether the time panel comes before or after the calendar. */
  declare timePanelPosition: 'start' | 'end';

  /** Shows each chosen day of a multiple selection as a removable chip. */
  declare showChips: boolean | undefined;

  /** Chips shown before the rest collapse into "+N more". */
  declare chipLimit: number | undefined;

  /** Custom chip label for a day (`yyyy-MM-dd`). */
  declare chipText: ((day: string) => string) | undefined;

  declare autoAdvanceToTime: boolean;

  /** In the tabs layout, each tab also shows the picked date or time. */
  declare showTabValues: boolean | undefined;

  declare showInput: boolean;

  declare mobilePresentation: 'sheet' | 'fullscreen';

  declare showModeSwitcher: boolean | undefined;

  declare coerceOnModeChange: 'truncate' | 'clear' | 'keep';

  declare allowTyping: boolean;

  declare inputMode: 'freeText' | 'segments';

  declare formatHint: string | undefined;

  declare showFormatHint: boolean;

  declare hintPosition: 'below' | 'inline-suffix';

  declare clearButtonVisibility: 'always' | 'hasValue' | 'hoverOrFocus';

  declare clearButtonLabel: string | undefined;

  declare autoAdvance: boolean;

  declare tabNavigatesSegments: boolean;

  declare separatorAdvances: boolean;

  declare segmentWrap: 'wrap' | 'clamp' | 'roll';

  declare pageStep: Partial<Record<string, number>> | undefined;

  declare snapTypedToStep: 'nearest' | 'floor' | 'none' | 'reject';

  declare clearAllShortcut: 'ctrl-backspace' | 'none';

  declare allowPartialOnBlur: boolean;

  declare parseFormats: string[] | undefined;

  declare parse:
    | ((
        text: string,
        context: {
          mode:
            | 'date'
            | 'time'
            | 'datetime'
            | 'month'
            | 'quarter'
            | 'year'
            | 'decade'
            | 'week';
          format: string;
          locale?: string;
        },
      ) => Date | number | null | undefined)
    | undefined;

  declare twoDigitYear: 'pivot' | 'window' | 'reject';

  declare twoDigitYearPivot: number;

  declare yearWindow: { past?: number; future?: number } | undefined;

  declare pasteMode: 'parse' | 'insert' | 'disabled';

  declare inputEditable: boolean;

  declare openOnInputClick: boolean;

  declare openOnKey: boolean;

  declare commitTriggers: ('blur' | 'enter' | 'complete')[] | undefined;

  declare invalidOnBlur: 'revert' | 'keep' | 'clear';

  declare errorMessage: string | undefined;

  declare escapeReverts: boolean;

  declare inputModeHint: 'numeric' | 'text' | 'none' | undefined;

  /** Lets a readonly picker open to show its panel; picks stay blocked. */
  declare openWhenReadonly: boolean;

  /** Native `enterkeyhint` of the inner input; reactive, so setting it later re-renders. */
  declare enterKeyHint: string;

  declare autocomplete: string;

  constructor() {
    super();
    this.enterKeyHint = '';
    this.editFocused = false;
    this.listInterval = 30;
    this.nowFallback = 'none';
    this.timePanelPosition = 'end';
    this.autoAdvanceToTime = true;
    this.showInput = false;
    this.mobilePresentation = 'sheet';
    this.coerceOnModeChange = 'truncate';
    this.allowTyping = true;
    this.inputMode = 'freeText';
    this.showFormatHint = false;
    this.hintPosition = 'below';
    this.clearButtonVisibility = 'hasValue';
    this.autoAdvance = true;
    this.tabNavigatesSegments = false;
    this.separatorAdvances = true;
    this.segmentWrap = 'wrap';
    this.snapTypedToStep = 'floor';
    this.clearAllShortcut = 'ctrl-backspace';
    this.allowPartialOnBlur = false;
    this.twoDigitYear = 'pivot';
    this.twoDigitYearPivot = 70;
    this.pasteMode = 'parse';
    this.inputEditable = true;
    this.openOnInputClick = false;
    this.openOnKey = true;
    this.openWhenReadonly = false;
    this.invalidOnBlur = 'keep';
    this.escapeReverts = true;
    this.autocomplete = 'off';
  }
}
