import type {
  WarMonthYearPickerMode,
  WarMonthYearPickerValueInput,
  WarMonthYearPickerView,
  WarMonthYearPickerQuarterLayout,
  WarMonthYearPickerFiscalGranularity,
  WarMonthYearPickerFiscalYearNaming,
  WarMonthYearPickerFiscalYearLabelFormatter,
  WarMonthYearPickerModeSwitcherPosition,
  WarMonthYearPickerModeLabels,
  WarMonthYearPickerModeSwitchStrategy,
  WarMonthYearPickerParseInputFn,
  WarMonthYearPickerStorageAdapter,
} from './month-year-picker-model.js';
import { WarKitElement } from '../../base/war-kit-element.js';

/** Declares the mode, value, view, fiscal, switcher and typed input properties of the month-year picker. */
export abstract class MonthYearPickerModePropertiesBase extends WarKitElement {
  static override properties = {
    ...WarKitElement.properties,
    mode: { reflect: true },
    defaultMode: { attribute: 'default-mode' },
    value: { attribute: false },
    defaultValue: { attribute: false },
    viewYear: { type: Number, attribute: 'view-year' },
    view: { reflect: true },
    allowDrillUp: { type: Boolean, attribute: 'allow-drill-up' },
    monthGridColumns: { type: Number, attribute: 'month-grid-columns' },
    yearsPerPage: { type: Number, attribute: 'years-per-page' },
    quarterLayout: { attribute: 'quarter-layout' },
    showPeriodHints: { type: Boolean, attribute: 'show-period-hints' },
    fiscalYearStartMonth: { type: Number, attribute: 'fiscal-year-start-month' },
    fiscalGranularity: { attribute: 'fiscal-granularity' },
    fiscalYearNaming: { attribute: 'fiscal-year-naming' },
    fiscalYearLabelFormatter: { attribute: false },
    showModeSwitcher: { type: Boolean, attribute: 'show-mode-switcher' },
    modeSwitcherPosition: { attribute: 'mode-switcher-position' },
    modeLabels: { attribute: false },
    allowedModes: { attribute: false },
    modeSwitchValueStrategy: { attribute: 'mode-switch-value-strategy' },
    clearable: { type: Boolean },
    required: { type: Boolean },
    rangeEndInclusive: { type: Boolean, attribute: 'range-end-inclusive' },
    editable: { type: Boolean },
    parseInput: { attribute: false },
    inputPatterns: { attribute: false },
    autoSwitchModeOnInput: { type: Boolean, attribute: 'auto-switch-mode-on-input' },
    twoDigitYearPivot: { type: Number, attribute: 'two-digit-year-pivot' },
    persistMode: { type: Boolean, attribute: 'persist-mode' },
    storageAdapter: { attribute: false },
  };

  declare mode: WarMonthYearPickerMode | undefined;

  declare defaultMode: WarMonthYearPickerMode | undefined;

  declare value: WarMonthYearPickerValueInput | undefined;

  declare defaultValue: WarMonthYearPickerValueInput | undefined;

  declare viewYear: number;

  declare view: WarMonthYearPickerView | undefined;

  declare allowDrillUp: boolean;

  declare monthGridColumns: 3 | 4 | 6;

  declare yearsPerPage: number;

  declare quarterLayout: WarMonthYearPickerQuarterLayout;

  declare showPeriodHints: boolean;

  declare fiscalYearStartMonth: number;

  declare fiscalGranularity: WarMonthYearPickerFiscalGranularity;

  declare fiscalYearNaming: WarMonthYearPickerFiscalYearNaming;

  declare fiscalYearLabelFormatter: WarMonthYearPickerFiscalYearLabelFormatter | null;

  declare showModeSwitcher: boolean;

  declare modeSwitcherPosition: WarMonthYearPickerModeSwitcherPosition;

  declare modeLabels: WarMonthYearPickerModeLabels | null;

  declare allowedModes: WarMonthYearPickerMode[] | null;

  declare modeSwitchValueStrategy: WarMonthYearPickerModeSwitchStrategy;

  declare clearable: boolean;

  declare required: boolean;

  declare rangeEndInclusive: boolean;

  declare editable: boolean;

  declare parseInput: WarMonthYearPickerParseInputFn | null;

  declare inputPatterns: string[] | null;

  declare autoSwitchModeOnInput: boolean;

  declare twoDigitYearPivot: number;

  declare persistMode: boolean;

  declare storageAdapter: WarMonthYearPickerStorageAdapter | null;

  constructor() {
    super();
    const nowYear = new Date().getFullYear();
    this.viewYear = nowYear;
    this.mode = undefined;
    this.defaultMode = undefined;
    this.value = undefined;
    this.defaultValue = undefined;
    this.view = undefined;
    this.allowDrillUp = true;
    this.monthGridColumns = 4;
    this.yearsPerPage = 12;
    this.quarterLayout = '2x2';
    this.showPeriodHints = true;
    this.fiscalYearStartMonth = 1;
    this.fiscalGranularity = 'month';
    this.fiscalYearNaming = 'end';
    this.fiscalYearLabelFormatter = null;
    this.showModeSwitcher = false;
    this.modeSwitcherPosition = 'top';
    this.modeLabels = null;
    this.allowedModes = null;
    this.modeSwitchValueStrategy = 'convert';
    this.clearable = false;
    this.required = false;
    this.rangeEndInclusive = true;
    this.editable = false;
    this.parseInput = null;
    this.inputPatterns = null;
    this.autoSwitchModeOnInput = false;
    this.twoDigitYearPivot = 49;
    this.persistMode = false;
    this.storageAdapter = null;
  }
}
