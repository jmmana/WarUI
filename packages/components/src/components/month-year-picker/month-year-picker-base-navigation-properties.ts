import type {
  WarMonthYearPickerActivePeriod,
  WarMonthYearPickerHeaderFormatFn,
  WarMonthYearPickerCellTemplateFn,
  WarMonthYearPickerCellClassFn,
  WarMonthYearPickerColumnsByView,
  WarMonthYearPickerReopenBehavior,
  WarMonthYearPickerViewAnnouncementFormatFn,
  WarMonthYearPickerInterruptPolicy,
} from './month-year-picker-views.js';
import type {
  WarMonthYearPickerNavStepMap,
  WarMonthYearPickerTodayButtonMode,
  WarMonthYearPickerHeaderMode,
  WarMonthYearPickerYearSelectRange,
  WarMonthYearPickerYearSelectOrder,
  WarMonthYearPickerKeyBindings,
  WarMonthYearPickerYearListMode,
  WarMonthYearPickerPageOrientation,
  WarMonthYearPickerOpenTo,
  WarMonthYearPickerDateDisabledFn,
} from './month-year-picker-nav.js';
import type {
  WarMonthYearPickerView,
  WarMonthYearPickerValueInput,
} from './month-year-picker-model.js';
import { MonthYearPickerViewPropertiesBase } from './month-year-picker-base-view-properties.js';

/** Declares the header, cell, column, navigation step and keyboard properties of the month-year picker. */
export abstract class MonthYearPickerNavigationPropertiesBase extends MonthYearPickerViewPropertiesBase {
  static override properties = {
    ...MonthYearPickerViewPropertiesBase.properties,
    activePeriod: { attribute: false },
    rememberDrillFocus: { type: Boolean, attribute: 'remember-drill-focus' },
    showToday: { type: Boolean, attribute: 'show-today' },
    today: { attribute: false },
    headerFormat: { attribute: false },
    cellTemplate: { attribute: false },
    cellClass: { attribute: false },
    columns: { type: Number },
    columnsByView: { attribute: false },
    reopenBehavior: { attribute: 'reopen-behavior' },
    announcementFormat: { attribute: false },
    interruptPolicy: { attribute: 'interrupt-policy' },
    prevLabel: { attribute: 'prev-label' },
    nextLabel: { attribute: 'next-label' },
    disabledPeriods: { attribute: false },
    showNavButtons: { type: Boolean, attribute: 'show-nav-buttons' },
    viewDate: { attribute: 'view-date' },
    navigationStep: { attribute: false },
    showFastNav: { type: Boolean, attribute: 'show-fast-nav' },
    fastNavStep: { attribute: false },
    fastPrevLabel: { attribute: 'fast-prev-label' },
    fastNextLabel: { attribute: 'fast-next-label' },
    headerZoom: { type: Boolean, attribute: 'header-zoom' },
    minView: { attribute: 'min-view' },
    maxView: { attribute: 'max-view' },
    selectionView: { attribute: 'selection-view' },
    minDate: { attribute: 'min-date' },
    maxDate: { attribute: 'max-date' },
    showTodayButton: { type: Boolean, attribute: 'show-today-button' },
    todayLabel: { attribute: 'today-label' },
    todayButtonMode: { attribute: 'today-button-mode' },
    headerMode: { attribute: 'header-mode' },
    yearSelectRange: { attribute: false },
    yearSelectOrder: { attribute: 'year-select-order' },
    keyboardNavigation: { type: Boolean, attribute: 'keyboard-navigation' },
    keyBindings: { attribute: false },
    yearListMode: { attribute: 'year-list-mode' },
    infiniteBuffer: { type: Number, attribute: 'infinite-buffer' },
    pageOrientation: { attribute: 'page-orientation' },
    initialViewDate: { attribute: 'initial-view-date' },
    openTo: { attribute: 'open-to' },
    virtualize: { type: Boolean },
    skipDisabledPages: { type: Boolean, attribute: 'skip-disabled-pages' },
    isDateDisabled: { attribute: false },
  };

  declare activePeriod: WarMonthYearPickerActivePeriod | null;

  declare rememberDrillFocus: boolean;

  declare showToday: boolean;

  declare today: Date | null;

  declare headerFormat: WarMonthYearPickerHeaderFormatFn | null;

  declare cellTemplate: WarMonthYearPickerCellTemplateFn | null;

  declare cellClass: WarMonthYearPickerCellClassFn | null;

  declare columns: number | null;

  declare columnsByView: WarMonthYearPickerColumnsByView | null;

  declare reopenBehavior: WarMonthYearPickerReopenBehavior;

  declare announcementFormat: WarMonthYearPickerViewAnnouncementFormatFn | null;

  declare interruptPolicy: WarMonthYearPickerInterruptPolicy;

  declare prevLabel: string;

  declare nextLabel: string;

  declare disabledPeriods: string[] | null;

  declare showNavButtons: boolean;

  declare viewDate: Date | string | null | undefined;

  declare navigationStep: WarMonthYearPickerNavStepMap | null;

  declare showFastNav: boolean;

  declare fastNavStep: WarMonthYearPickerNavStepMap | null;

  declare fastPrevLabel: string;

  declare fastNextLabel: string;

  declare headerZoom: boolean;

  declare minView: WarMonthYearPickerView | undefined;

  declare maxView: WarMonthYearPickerView | undefined;

  declare selectionView: WarMonthYearPickerView | undefined;

  declare minDate: WarMonthYearPickerValueInput | null;

  declare maxDate: WarMonthYearPickerValueInput | null;

  declare showTodayButton: boolean;

  declare todayLabel: string;

  declare todayButtonMode: WarMonthYearPickerTodayButtonMode;

  declare headerMode: WarMonthYearPickerHeaderMode;

  declare yearSelectRange: WarMonthYearPickerYearSelectRange | null;

  declare yearSelectOrder: WarMonthYearPickerYearSelectOrder;

  declare keyboardNavigation: boolean;

  declare keyBindings: WarMonthYearPickerKeyBindings | null;

  declare yearListMode: WarMonthYearPickerYearListMode;

  declare infiniteBuffer: number;

  declare pageOrientation: WarMonthYearPickerPageOrientation;

  declare initialViewDate: WarMonthYearPickerValueInput | null;

  declare openTo: WarMonthYearPickerOpenTo;

  declare virtualize: boolean;

  declare skipDisabledPages: boolean;

  declare isDateDisabled: WarMonthYearPickerDateDisabledFn | null;

  constructor() {
    super();
    this.activePeriod = null;
    this.rememberDrillFocus = true;
    this.showToday = true;
    this.today = null;
    this.headerFormat = null;
    this.cellTemplate = null;
    this.cellClass = null;
    this.columns = null;
    this.columnsByView = null;
    this.reopenBehavior = 'reset';
    this.announcementFormat = null;
    this.interruptPolicy = 'cancel';
    this.prevLabel = 'Previous';
    this.nextLabel = 'Next';
    this.disabledPeriods = null;
    this.showNavButtons = true;
    this.viewDate = undefined;
    this.navigationStep = null;
    this.showFastNav = false;
    this.fastNavStep = null;
    this.fastPrevLabel = 'Previous fast';
    this.fastNextLabel = 'Next fast';
    this.headerZoom = true;
    this.minView = undefined;
    this.maxView = undefined;
    this.selectionView = undefined;
    this.minDate = null;
    this.maxDate = null;
    this.showTodayButton = false;
    this.todayLabel = 'This month';
    this.todayButtonMode = 'navigate';
    this.headerMode = 'label';
    this.yearSelectRange = null;
    this.yearSelectOrder = 'asc';
    this.keyboardNavigation = true;
    this.keyBindings = null;
    this.yearListMode = 'grid';
    this.infiniteBuffer = 2;
    this.pageOrientation = 'horizontal';
    this.initialViewDate = null;
    this.openTo = 'auto';
    this.virtualize = false;
    this.skipDisabledPages = false;
    this.isDateDisabled = null;
  }
}
