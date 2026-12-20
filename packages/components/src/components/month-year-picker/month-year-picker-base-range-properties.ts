import type {
  WarMonthYearPickerSelectionMode,
  WarMonthYearPickerGranularity,
  WarMonthYearPickerRangeValue,
  WarMonthYearPickerReverseSelection,
  WarMonthYearPickerPanelNavigation,
  WarMonthYearPickerRangePoint,
  WarMonthYearPickerDisabledInRange,
  WarMonthYearPickerRangeEditMode,
  WarMonthYearPickerRangeEndpoint,
  WarMonthYearPickerSpanLengthFormatter,
  WarMonthYearPickerRangePreset,
  WarMonthYearPickerAnnouncementFormatter,
} from './month-year-picker-range.js';
import { MonthYearPickerLimitPropertiesBase } from './month-year-picker-base-limit-properties.js';

/** Declares the selection mode, range, panel, preset and announcement properties of the month-year picker. */
export abstract class MonthYearPickerRangePropertiesBase extends MonthYearPickerLimitPropertiesBase {
  static override properties = {
    ...MonthYearPickerLimitPropertiesBase.properties,
    selectionMode: { attribute: 'selection-mode', reflect: true },
    granularity: { reflect: true },
    rangeValue: { attribute: false },
    defaultRangeValue: { attribute: false },
    rangeHoverPreview: { type: Boolean, attribute: 'range-hover-preview' },
    previewClass: { attribute: 'preview-class' },
    reverseSelection: { attribute: 'reverse-selection' },
    allowSingleUnitRange: { type: Boolean, attribute: 'allow-single-unit-range' },
    minSpan: { type: Number, attribute: 'min-span' },
    maxSpan: { type: Number, attribute: 'max-span' },
    allowOpenEnd: { type: Boolean, attribute: 'allow-open-end' },
    allowOpenStart: { type: Boolean, attribute: 'allow-open-start' },
    panels: { type: Number },
    panelGap: { attribute: 'panel-gap' },
    responsivePanels: { type: Boolean, attribute: 'responsive-panels' },
    panelNavigation: { attribute: 'panel-navigation' },
    disabledMonths: { attribute: false },
    disabledInRange: { attribute: 'disabled-in-range' },
    editMode: { attribute: 'edit-mode' },
    activeEndpoint: { attribute: 'active-endpoint' },
    showSpanLength: { type: Boolean, attribute: 'show-span-length' },
    formatSpanLength: { attribute: false },
    presets: { attribute: false },
    presetReferenceDate: { attribute: false },
    showInputs: { type: Boolean, attribute: 'show-inputs' },
    inputFormat: { attribute: 'input-format' },
    spanStep: { type: Number, attribute: 'span-step' },
    stepAnchorMonth: { type: Number, attribute: 'step-anchor-month' },
    dragSelection: { type: Boolean, attribute: 'drag-selection' },
    announcements: { attribute: false },
    formatAnnouncement: { attribute: false },
  };

  declare selectionMode: WarMonthYearPickerSelectionMode;

  declare granularity: WarMonthYearPickerGranularity;

  declare rangeValue: WarMonthYearPickerRangeValue | null | undefined;

  declare defaultRangeValue: WarMonthYearPickerRangeValue | null | undefined;

  declare rangeHoverPreview: boolean;

  declare previewClass: string;

  declare reverseSelection: WarMonthYearPickerReverseSelection;

  declare allowSingleUnitRange: boolean;

  declare minSpan: number | null;

  declare maxSpan: number | null;

  declare allowOpenEnd: boolean;

  declare allowOpenStart: boolean;

  declare panels: number;

  declare panelGap: string;

  declare responsivePanels: boolean;

  declare panelNavigation: WarMonthYearPickerPanelNavigation;

  declare disabledMonths: WarMonthYearPickerRangePoint[] | null;

  declare disabledInRange: WarMonthYearPickerDisabledInRange;

  declare editMode: WarMonthYearPickerRangeEditMode;

  declare activeEndpoint: WarMonthYearPickerRangeEndpoint;

  declare showSpanLength: boolean;

  declare formatSpanLength: WarMonthYearPickerSpanLengthFormatter | null;

  declare presets: WarMonthYearPickerRangePreset[] | null;

  declare presetReferenceDate: Date | null;

  declare showInputs: boolean;

  declare inputFormat: string;

  declare spanStep: number;

  declare stepAnchorMonth: number;

  declare dragSelection: boolean;

  declare announcements: Record<string, string> | null;

  declare formatAnnouncement: WarMonthYearPickerAnnouncementFormatter | null;

  constructor() {
    super();
    this.selectionMode = 'single';
    this.granularity = 'month';
    this.rangeValue = undefined;
    this.defaultRangeValue = undefined;
    this.rangeHoverPreview = true;
    this.previewClass = 'myp-cell-preview';
    this.reverseSelection = 'swap';
    this.allowSingleUnitRange = true;
    this.minSpan = null;
    this.maxSpan = null;
    this.allowOpenEnd = false;
    this.allowOpenStart = false;
    this.panels = 1;
    this.panelGap = '0.75rem';
    this.responsivePanels = false;
    this.panelNavigation = 'linked';
    this.disabledMonths = null;
    this.disabledInRange = 'block';
    this.editMode = 'auto';
    this.activeEndpoint = 'start';
    this.showSpanLength = false;
    this.formatSpanLength = null;
    this.presets = null;
    this.presetReferenceDate = null;
    this.showInputs = false;
    this.inputFormat = 'YYYY-MM';
    this.spanStep = 1;
    this.stepAnchorMonth = 1;
    this.dragSelection = false;
    this.announcements = null;
    this.formatAnnouncement = null;
  }
}
