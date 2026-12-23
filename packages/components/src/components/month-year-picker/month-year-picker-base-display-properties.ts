import type {
  WarMonthYearPickerAnimation,
  WarMonthYearPickerIconRenderFn,
  WarMonthYearPickerHeaderTemplateFn,
  WarMonthYearPickerPanelStep,
} from './month-year-picker-nav.js';
import type {
  WarMonthYearPickerMonthDisabledFn,
  WarMonthYearPickerYearDisabledFn,
} from './month-year-picker-constraints.js';
import { MonthYearPickerNavigationPropertiesBase } from './month-year-picker-base-navigation-properties.js';

/** Declares the animation, icon, panel, minimum, maximum and disabled period properties of the month-year picker. */
export abstract class MonthYearPickerDisplayPropertiesBase extends MonthYearPickerNavigationPropertiesBase {
  static override properties = {
    ...MonthYearPickerNavigationPropertiesBase.properties,
    animation: { attribute: 'animation' },
    animationDuration: { type: Number, attribute: 'animation-duration' },
    prevIcon: { attribute: false },
    nextIcon: { attribute: false },
    fastPrevIcon: { attribute: false },
    fastNextIcon: { attribute: false },
    headerTemplate: { attribute: false },
    panelStep: { attribute: 'panel-step' },
    linkedPanels: { type: Boolean, attribute: 'linked-panels' },
    wheelNavigation: { type: Boolean, attribute: 'wheel-navigation' },
    swipeNavigation: { type: Boolean, attribute: 'swipe-navigation' },
    announceNavigation: { type: Boolean, attribute: 'announce-navigation' },
    min: { attribute: 'min' },
    max: { attribute: 'max' },
    hideOutOfRange: { type: Boolean, attribute: 'hide-out-of-range' },
    disablePast: { type: Boolean, attribute: 'disable-past' },
    disableFuture: { type: Boolean, attribute: 'disable-future' },
    referenceDate: { attribute: 'reference-date' },
    isMonthDisabled: { attribute: false },
    isYearDisabled: { attribute: false },
  };

  declare animation: WarMonthYearPickerAnimation | undefined;

  declare animationDuration: number | undefined;

  declare prevIcon: WarMonthYearPickerIconRenderFn | string | null;

  declare nextIcon: WarMonthYearPickerIconRenderFn | string | null;

  declare fastPrevIcon: WarMonthYearPickerIconRenderFn | string | null;

  declare fastNextIcon: WarMonthYearPickerIconRenderFn | string | null;

  declare headerTemplate: WarMonthYearPickerHeaderTemplateFn | null;

  declare panelStep: WarMonthYearPickerPanelStep;

  declare linkedPanels: boolean;

  declare wheelNavigation: boolean;

  declare swipeNavigation: boolean;

  declare announceNavigation: boolean;

  declare min: string | null;

  declare max: string | null;

  declare hideOutOfRange: boolean;

  declare disablePast: boolean;

  declare disableFuture: boolean;

  declare referenceDate: Date | string | null;

  declare isMonthDisabled: WarMonthYearPickerMonthDisabledFn | null;

  declare isYearDisabled: WarMonthYearPickerYearDisabledFn | null;

  constructor() {
    super();
    this.animation = undefined;
    this.animationDuration = undefined;
    this.prevIcon = null;
    this.nextIcon = null;
    this.fastPrevIcon = null;
    this.fastNextIcon = null;
    this.headerTemplate = null;
    this.panelStep = 'one';
    this.linkedPanels = true;
    this.wheelNavigation = false;
    this.swipeNavigation = false;
    this.announceNavigation = true;
    this.min = null;
    this.max = null;
    this.hideOutOfRange = false;
    this.disablePast = false;
    this.disableFuture = false;
    this.referenceDate = null;
    this.isMonthDisabled = null;
    this.isYearDisabled = null;
  }
}
