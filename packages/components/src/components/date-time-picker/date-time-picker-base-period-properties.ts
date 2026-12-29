import type { PropertyDeclarations } from 'lit';
import type { WarDateTimePickerCellContext } from './cell-content.js';
import { DateTimePickerValuePropertiesBase } from './date-time-picker-base-value-properties.js';

/** Declares the options of the month, quarter, year and decade views. */
export class DateTimePickerPeriodPropertiesBase extends DateTimePickerValuePropertiesBase {
  static override properties: PropertyDeclarations = {
    showAdjacentYears: {
      attribute: 'show-adjacent-years',
      converter: (value: string | null) =>
        value === null ? undefined : value !== 'false',
    },
    decadeLabelFormat: { attribute: 'decade-label-format' },
    quarterLabelFormat: { attribute: 'quarter-label-format' },
    showQuarterMonths: { type: Boolean, attribute: 'show-quarter-months' },
    showQuarterView: { type: Boolean, attribute: 'show-quarter-view' },
    partialPeriodPolicy: { attribute: 'partial-period-policy' },
    yearWindowAlign: { attribute: 'year-window-align' },
    yearWindowStart: { type: Number, attribute: 'year-window-start' },
    renderMonthCell: { attribute: false },
    cellClass: { attribute: false },
    isMonthDisabled: { attribute: false },
    isQuarterDisabled: { attribute: false },
    isYearDisabled: { attribute: false },
    isDecadeDisabled: { attribute: false },
  };

  /** `false` leaves out the year before and after the decade; unset shows them. */
  declare showAdjacentYears: boolean | undefined;
  /** Decade cells: `start` writes "2020s" (unset), `range` "2020-2029". */
  declare decadeLabelFormat: 'start' | 'range' | undefined;
  /** Quarter cells: `short` "Q1" (unset), `long` "1st quarter", `months` "Jan – Mar". */
  declare quarterLabelFormat: 'short' | 'long' | 'months' | undefined;
  /** Adds the months of each quarter under its label. */
  declare showQuarterMonths: boolean | undefined;
  /** Adds a quarter view between the month and year views. */
  declare showQuarterView: boolean | undefined;
  /**
   * A period partly outside `min`/`max` in modes `month`, `quarter`, `year` and
   * `decade`: `clamp` commits the bound, `disable` disables a period whose
   * anchor day is outside. Unset leaves the anchor to validation.
   */
  declare partialPeriodPolicy: 'clamp' | 'disable' | undefined;
  /**
   * `decade` (unset) starts the year window on a round year, `centered` keeps the
   * active year in the middle, `fixed` counts windows from `yearWindowStart`.
   * With it set, `yearsPerPage` is 4 to 40 and the columns follow it.
   */
  declare yearWindowAlign: 'decade' | 'centered' | 'fixed' | undefined;
  declare yearWindowStart: number | undefined;
  /** Content of a month cell; the cell keeps its states and ARIA. */
  declare renderMonthCell:
    ((context: WarDateTimePickerCellContext) => unknown) | undefined;
  /** Extra class and part names of a cell, beside its states. */
  declare cellClass:
    ((context: WarDateTimePickerCellContext) => string | undefined) | undefined;
  /** Disable periods, beside `min` and `max`; each gets the first day of the period. */
  declare isMonthDisabled:
    ((date: Date) => boolean | { disabled: boolean; reason?: string }) | undefined;
  declare isQuarterDisabled:
    ((date: Date) => boolean | { disabled: boolean; reason?: string }) | undefined;
  declare isYearDisabled:
    ((date: Date) => boolean | { disabled: boolean; reason?: string }) | undefined;
  declare isDecadeDisabled:
    ((date: Date) => boolean | { disabled: boolean; reason?: string }) | undefined;
}
