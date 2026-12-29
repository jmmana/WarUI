import { type WarDateTimePickerOverlapPolicy, type WarDateTimePickerNamedRange } from './range-compare.js';
import { type WarDayMeta, type WarDayCategory, type WarHeatmapOptions } from './range-annotations.js';
import { type WarDateTimePickerRange } from './range-selection.js';
import { type PropertyDeclarations } from 'lit';
import { DateTimePickerPositionPropertiesBase } from './date-time-picker-base-position-properties.js';

/** Declares the compare toggle and adjust mode properties of the date-time picker. */
export class DateTimePickerComparePropertiesBase extends DateTimePickerPositionPropertiesBase {
  static override properties: PropertyDeclarations = {
    showCompareToggle: { type: Boolean, attribute: 'show-compare-toggle' },
    multipleRanges: { type: Boolean, attribute: 'multiple-ranges' },
    maxRanges: { type: Number, attribute: 'max-ranges' },
    rangeOverlapPolicy: { attribute: 'range-overlap-policy' },
    ranges: { attribute: false },
    rangePatterns: { type: Boolean, attribute: 'range-patterns' },
    combinedApply: { type: Boolean, attribute: 'combined-apply' },
    sharedKey: { attribute: 'shared-key' },
    dayMeta: { attribute: false },
    dayMetaResolver: { attribute: false },
    holidays: { attribute: false },
    holidayProvider: { attribute: false },
    holidayDisplay: { attribute: 'holiday-display' },
    disableHolidays: { type: Boolean, attribute: 'disable-holidays' },
    dayCategories: { attribute: false },
    showLegend: { type: Boolean, attribute: 'show-legend' },
    legendPosition: { attribute: 'legend-position' },
    dayTooltip: { type: Boolean, attribute: 'day-tooltip' },
    tooltipDelay: { type: Number, attribute: 'tooltip-delay' },
    tooltipTemplate: { attribute: false },
    tooltipLoader: { attribute: false },
    annotationAnnouncement: {
      type: Boolean,
      attribute: 'annotation-announcement',
    },
    monthCaptionTemplate: { attribute: false },
    monthFooterTemplate: { attribute: false },
    weekdayHeaderTemplate: { attribute: false },
    footerTemplate: { attribute: false },
    heatmap: { attribute: false },
    annotationPlacement: { attribute: 'annotation-placement' },
    dayMetaLoader: { attribute: false },
    metaLoadingDisplay: { attribute: 'meta-loading-display' },
    dayRenderKey: { attribute: false },
    initialFocus: { attribute: 'initial-focus' },
    showKeyboardPreview: { type: Boolean, attribute: 'show-keyboard-preview' },
    showRangePreview: { attribute: 'show-range-preview', converter: (value: string | null) => value !== 'false' },
    escapeBehavior: { attribute: 'escape-behavior' },
    focusOnOpen: { type: Boolean, attribute: 'focus-on-open' },
    crossOffset: { type: Number, attribute: 'cross-offset' },
    disablePortal: { type: Boolean, attribute: 'disable-portal' },
    portalTarget: { attribute: 'portal-target' },
    triggerPosition: { attribute: 'trigger-position' },
    positionStrategy: { attribute: 'position-strategy' },
    repositionOnResize: { type: Boolean, attribute: 'reposition-on-resize' },
    layerZIndex: { type: Number, attribute: 'layer-z-index' },
    confirmDiscard: { type: Boolean, attribute: 'confirm-discard' },
    mountStrategy: { attribute: 'mount-strategy' },
    startName: { attribute: 'start-name' },
    endName: { attribute: 'end-name' },
    formFieldNaming: { attribute: 'form-field-naming' },
    keywordTokens: { attribute: false },
    historyLimit: { type: Number, attribute: 'history-limit' },
    shiftExtend: { type: Boolean, attribute: 'shift-extend' },
    restoreFocus: { attribute: 'restore-focus' },
    haptics: { type: Boolean },
    todayTimeZone: { attribute: 'today-time-zone' },
    sanitizeInput: { type: Boolean, attribute: 'sanitize-input' },
    ambiguityMode: { attribute: 'ambiguity-mode' },
    iconMirror: { attribute: false },
    dayDescriptionFormatter: { attribute: false },
    dayLabelFormatter: { attribute: false },
    inRangeLabel: { attribute: 'in-range-label' },
    contrast: { reflect: true },
    touchTargetMode: { attribute: 'touch-target-mode', reflect: true },
    previewDescriptionTemplate: { attribute: 'preview-description-template' },
    adjustMode: { attribute: 'adjust-mode' },
  };

  declare showCompareToggle: boolean | undefined;

  /** Several independent ranges instead of one. */
  declare multipleRanges: boolean | undefined;

  declare maxRanges: number | undefined;

  declare rangeOverlapPolicy: WarDateTimePickerOverlapPolicy | undefined;

  declare ranges: WarDateTimePickerNamedRange[] | undefined;

  /** Adds hatching so ranges differ without relying on colour. */
  declare rangePatterns: boolean | undefined;

  /** Combined edits wait for applyCombined() / cancelCombined(). */
  declare combinedApply: boolean | undefined;

  /** Pickers with the same key share one combined value. */
  declare sharedKey: string | undefined;

  /** Per-day annotations keyed by ISO day (dots, badge, price, category, tooltip, holiday, heat value). */
  declare dayMeta: Record<string, WarDayMeta> | undefined;

  declare dayMetaResolver:
    ((day: string) => WarDayMeta | undefined) | undefined;

  /** Holidays as `{ day: name }`, or computed per year by holidayProvider. */
  declare holidays: Record<string, string> | undefined;

  declare holidayProvider:
    ((year: number) => Record<string, string>) | undefined;

  declare holidayDisplay: 'dot' | 'background' | undefined;

  declare disableHolidays: boolean | undefined;

  declare dayCategories: Record<string, WarDayCategory> | undefined;

  declare showLegend: boolean | undefined;

  declare legendPosition: 'top' | 'bottom' | undefined;

  /** Shows a tooltip after tooltipDelay ms on hover or focus. */
  declare dayTooltip: boolean | undefined;

  declare tooltipDelay: number | undefined;

  declare tooltipTemplate:
    | ((day: string, meta: WarDayMeta | undefined, loaded?: string) => unknown)
    | undefined;

  /** Loads tooltip text on demand; results are cached, a newer hover aborts the older request. */
  declare tooltipLoader:
    ((day: string, signal: AbortSignal) => Promise<string>) | undefined;

  /** Adds the annotations to each day's accessible name. */
  declare annotationAnnouncement: boolean | undefined;

  declare monthCaptionTemplate:
    | ((context: { year: number; month: number; label: string }) => unknown)
    | undefined;

  declare monthFooterTemplate:
    ((context: { year: number; month: number }) => unknown) | undefined;

  declare weekdayHeaderTemplate:
    ((context: { weekday: number; label: string }) => unknown) | undefined;

  declare footerTemplate: (() => unknown) | undefined;

  declare heatmap: WarHeatmapOptions | undefined;

  declare annotationPlacement: 'below' | 'corner' | undefined;

  /** Loads metadata for the visible month; `invalidateMeta()` forces a reload. */
  declare dayMetaLoader:
    | ((
        range: { from: string; to: string },
        signal: AbortSignal,
      ) => Promise<Record<string, WarDayMeta>>)
    | undefined;

  declare metaLoadingDisplay: 'spinner' | 'dim' | 'none' | undefined;

  declare initialFocus:
    'selection-start' | 'today' | 'first-enabled' | 'none' | undefined;

  declare focusOnOpen: boolean | undefined;

  declare showKeyboardPreview: boolean | undefined;

  /** The tentative range under the pointer or the focus; `false` draws none. */
  declare showRangePreview: boolean | undefined;

  /** 'layered' lets Escape first cancel a half-picked range, then close. */
  declare escapeBehavior: 'layered' | 'close' | undefined;

  declare crossOffset: number | undefined;

  declare disablePortal: boolean | undefined;

  /** `inline` keeps the popup in place in the page instead of the top layer, like `disablePortal`. */
  declare portalTarget: 'inline' | undefined;

  /** Side of the calendar button in the field: `end` (default) or `start`, in reading order. */
  declare triggerPosition: 'start' | 'end' | undefined;

  declare positionStrategy: 'fixed' | 'absolute' | undefined;

  declare repositionOnResize: boolean | undefined;

  declare layerZIndex: number | undefined;

  /** Deferred mode asks before an accidental dismissal drops pending changes. */
  declare confirmDiscard: boolean | undefined;

  declare mountStrategy:
    'lazy' | 'eager' | 'keep-mounted' | 'destroy-on-close' | undefined;

  /** Cache key for a day's resolved metadata; unchanged keys skip the resolver. */
  declare dayRenderKey: ((day: string) => string) | undefined;

  /** Form field names for the two ends; the range is then submitted as two entries. */
  declare startName: string | undefined;

  declare endName: string | undefined;

  /** Submits a range as `name[start]` and `name[end]`, or `name-start` and `name-end`. */
  declare formFieldNaming: 'brackets' | 'suffix' | undefined;

  /** Typed keywords (e.g. `today`) mapped to a range or a function that builds one. */
  declare keywordTokens:
    | Record<string, WarDateTimePickerRange | (() => WarDateTimePickerRange)>
    | undefined;

  /** How many range edits undo() can step back through (default 50). */
  declare historyLimit: number | undefined;

  /** Shift plus an arrow extends a range from an anchor day. */
  declare shiftExtend: boolean | undefined;

  /** Strips invisible bidi marks from typed or pasted text (default on). */
  declare sanitizeInput: boolean | undefined;

  /** 'reject' refuses slash dates that read differently as day-first and month-first. */
  declare ambiguityMode: 'accept' | 'reject' | undefined;

  /** Per-slot icon mirroring for the previous and next buttons. */
  declare iconMirror:
    | Partial<Record<'previous' | 'next', 'auto' | 'always' | 'never'>>
    | undefined;

  /** IANA zone that decides which calendar day counts as today. */
  declare todayTimeZone: string | undefined;

  /** Short vibration when a range is committed, where the device supports it. */
  declare haptics: boolean | undefined;

  /** Where focus goes on close: the calendar button (default), the end input, whatever opened it, or nowhere. */
  declare restoreFocus:
    'trigger' | 'end-input' | 'opener' | 'none' | undefined;

  /** Appends text to every day cell's description. */
  declare dayDescriptionFormatter:
    ((iso: string) => string | undefined) | undefined;

  /** Replaces the full date a day cell is named with; `label` is that date, empty keeps it. */
  declare dayLabelFormatter:
    | ((day: {
        date: Date;
        iso: string;
        label: string;
        isToday: boolean;
        isSelected: boolean;
        isDisabled: boolean;
      }) => string | undefined)
    | undefined;

  declare inRangeLabel: string | undefined;

  /** 'high' raises text and range-state contrast; 'auto' follows prefers-contrast. */
  declare contrast: 'standard' | 'high' | 'auto' | undefined;

  /** 'auto' enlarges day cells to a 44px touch target. */
  declare touchTargetMode: 'auto' | 'off' | undefined;

  /** Template for the focused cell's description while the end is pending; {n} is the day count. */
  declare previewDescriptionTemplate: string | undefined;

  declare adjustMode: 'tap-to-move' | 'keyboard-only' | undefined;

  constructor() {
    super();

  }
}
