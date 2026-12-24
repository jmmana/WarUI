import type {
  WarMonthYearPickerMultiValueInput,
  WarMonthYearPickerValueOrder,
  WarMonthYearPickerValueFormat,
  WarMonthYearPickerMaxBehavior,
  WarMonthYearPickerMinEnforcement,
  WarMonthYearPickerDisplayMode,
  WarMonthYearPickerChipVariant,
  WarMonthYearPickerMultiChipFormatter,
  WarMonthYearPickerClearPlacement,
  WarMonthYearPickerSelectAllScope,
  WarMonthYearPickerMultiPeriodShortcut,
  WarMonthYearPickerSelectionModel,
  WarMonthYearPickerMultiItemDisabledFn,
  WarMonthYearPickerCommitMode,
  WarMonthYearPickerMultiBeforeToggleFn,
  WarMonthYearPickerMultiPreset,
} from './month-year-picker-multi.js';
import { MonthYearPickerRangePropertiesBase } from './month-year-picker-base-range-properties.js';

/** Declares the multi value, chip, shortcut, counter and commit properties of the month-year picker. */
export abstract class MonthYearPickerMultiPropertiesBase extends MonthYearPickerRangePropertiesBase {
  static override properties = {
    ...MonthYearPickerRangePropertiesBase.properties,
    multiValue: { attribute: false },
    defaultMultiValue: { attribute: false },
    closeOnSelect: { type: Boolean, attribute: 'close-on-select' },
    toggleOnReselect: { type: Boolean, attribute: 'toggle-on-reselect' },
    valueOrder: { attribute: 'value-order' },
    valueFormat: { attribute: 'value-format' },
    maxSelections: { type: Number, attribute: 'max-selections' },
    maxBehavior: { attribute: 'max-behavior' },
    minSelections: { type: Number, attribute: 'min-selections' },
    minEnforcement: { attribute: 'min-enforcement' },
    displayMode: { attribute: 'display-mode' },
    chipVariant: { attribute: 'chip-variant' },
    chipRemovable: { type: Boolean, attribute: 'chip-removable' },
    backspaceRemoves: { type: Boolean, attribute: 'backspace-removes' },
    maxVisibleChips: { type: Number, attribute: 'max-visible-chips' },
    summaryTemplate: { attribute: 'summary-template' },
    formatChip: { attribute: false },
    monthFormat: { attribute: 'month-format' },
    clearButtonPlacement: { attribute: 'clear-button-placement' },
    showSelectAll: { type: Boolean, attribute: 'show-select-all' },
    selectAllScope: { attribute: 'select-all-scope' },
    showPeriodShortcuts: { type: Boolean, attribute: 'show-period-shortcuts' },
    periodShortcuts: { attribute: false },
    shiftRangeSelect: { type: Boolean, attribute: 'shift-range-select' },
    selectionModel: { attribute: 'selection-model' },
    isItemDisabled: { attribute: false },
    lockedValues: { attribute: false },
    showYearSelectionBadges: {
      type: Boolean,
      attribute: 'show-year-selection-badges',
    },
    showCounter: { type: Boolean, attribute: 'show-counter' },
    counterTemplate: { attribute: 'counter-template' },
    commitMode: { attribute: 'commit-mode' },
    // Reflected for forms, which read the attribute; an empty name adds none.
    name: { reflect: true, converter: { toAttribute: (value: string) => value || null } },
    beforeToggle: { attribute: false },
    multiPresets: { attribute: false },
  };

  declare multiValue:
    | WarMonthYearPickerMultiValueInput[]
    | WarMonthYearPickerMultiValueInput
    | null
    | undefined;

  declare defaultMultiValue:
    | WarMonthYearPickerMultiValueInput[]
    | WarMonthYearPickerMultiValueInput
    | null
    | undefined;

  declare closeOnSelect: boolean;

  declare toggleOnReselect: boolean;

  declare valueOrder: WarMonthYearPickerValueOrder;

  declare valueFormat: WarMonthYearPickerValueFormat;

  declare maxSelections: number | null;

  declare maxBehavior: WarMonthYearPickerMaxBehavior;

  declare minSelections: number | null;

  declare minEnforcement: WarMonthYearPickerMinEnforcement;

  declare displayMode: WarMonthYearPickerDisplayMode;

  declare chipVariant: WarMonthYearPickerChipVariant;

  declare chipRemovable: boolean;

  declare backspaceRemoves: boolean;

  declare maxVisibleChips: number;

  declare summaryTemplate: string;

  declare formatChip: WarMonthYearPickerMultiChipFormatter | null;

  declare monthFormat: 'short' | 'long' | 'numeric';

  declare clearButtonPlacement: WarMonthYearPickerClearPlacement;

  declare showSelectAll: boolean;

  declare selectAllScope: WarMonthYearPickerSelectAllScope;

  declare showPeriodShortcuts: boolean;

  declare periodShortcuts: WarMonthYearPickerMultiPeriodShortcut[] | null;

  declare shiftRangeSelect: boolean;

  declare selectionModel: WarMonthYearPickerSelectionModel;

  declare isItemDisabled: WarMonthYearPickerMultiItemDisabledFn | null;

  declare lockedValues: WarMonthYearPickerMultiValueInput[] | null;

  declare showYearSelectionBadges: boolean;

  declare showCounter: boolean;

  declare counterTemplate: string;

  declare commitMode: WarMonthYearPickerCommitMode;

  declare name: string;

  declare beforeToggle: WarMonthYearPickerMultiBeforeToggleFn | null;

  declare multiPresets: WarMonthYearPickerMultiPreset[] | null;

  constructor() {
    super();
    this.multiValue = undefined;
    this.defaultMultiValue = undefined;
    this.closeOnSelect = false;
    this.toggleOnReselect = true;
    this.valueOrder = 'chronological';
    this.valueFormat = 'object';
    this.maxSelections = null;
    this.maxBehavior = 'block';
    this.minSelections = null;
    this.minEnforcement = 'validate';
    this.displayMode = 'chips';
    this.chipVariant = 'outlined';
    this.chipRemovable = true;
    this.backspaceRemoves = true;
    this.maxVisibleChips = 3;
    this.summaryTemplate = '{count} selected';
    this.formatChip = null;
    this.monthFormat = 'short';
    this.clearButtonPlacement = 'input';
    this.showSelectAll = false;
    this.selectAllScope = 'page';
    this.showPeriodShortcuts = false;
    this.periodShortcuts = null;
    this.shiftRangeSelect = true;
    this.selectionModel = 'toggle';
    this.isItemDisabled = null;
    this.lockedValues = null;
    this.showYearSelectionBadges = false;
    this.showCounter = false;
    this.counterTemplate = '{count} selected';
    this.commitMode = 'immediate';
    this.name = '';
    this.beforeToggle = null;
    this.multiPresets = null;
  }
}
