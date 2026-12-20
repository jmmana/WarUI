import type { WarMonthYearPickerPresetMode } from './month-year-picker-multi.js';
import type { WarMonthYearPickerView } from './month-year-picker-model.js';
import type {
  WarMonthYearPickerViewTransition,
  WarMonthYearPickerPagingTransition,
} from './month-year-picker-views.js';
import { MonthYearPickerMultiPropertiesBase } from './month-year-picker-base-multi-properties.js';

/** Declares the start view, transition and paging properties of the month-year picker. */
export abstract class MonthYearPickerViewPropertiesBase extends MonthYearPickerMultiPropertiesBase {
  static override properties = {
    ...MonthYearPickerMultiPropertiesBase.properties,
    presetMode: { attribute: 'preset-mode' },
    startView: { attribute: 'start-view' },
    deepestView: { attribute: 'deepest-view' },
    topmostView: { attribute: 'topmost-view' },
    decadeStart: { type: Number, attribute: 'decade-start' },
    showAdjacentPeriods: { type: Boolean, attribute: 'show-adjacent-periods' },
    transition: {},
    transitionDuration: { type: Number, attribute: 'transition-duration' },
    transitionEasing: { attribute: 'transition-easing' },
    respectReducedMotion: { type: Boolean, attribute: 'respect-reduced-motion' },
    pagingTransition: { attribute: 'paging-transition' },
  };

  declare presetMode: WarMonthYearPickerPresetMode;

  declare startView: WarMonthYearPickerView | undefined;

  declare deepestView: WarMonthYearPickerView;

  declare topmostView: WarMonthYearPickerView;

  declare decadeStart: number | null;

  declare showAdjacentPeriods: boolean;

  declare transition: WarMonthYearPickerViewTransition;

  declare transitionDuration: number;

  declare transitionEasing: string;

  declare respectReducedMotion: boolean;

  declare pagingTransition: WarMonthYearPickerPagingTransition;

  constructor() {
    super();
    this.presetMode = 'replace';
    this.startView = undefined;
    this.deepestView = 'month';
    this.topmostView = 'decade';
    this.decadeStart = null;
    this.showAdjacentPeriods = false;
    this.transition = 'none';
    this.transitionDuration = 150;
    this.transitionEasing = 'ease';
    this.respectReducedMotion = true;
    this.pagingTransition = 'none';
  }
}
