import type { TwoDigitYearOptions, FormatOptions } from '@warlockcode/warui-core/datetime/format';
import type { PeriodOptions } from '@warlockcode/warui-core/datetime/period';
import type { WarDateTimePickerRangeTimes } from './range-time.js';

/** Private getters of WarDateTimePicker. */
export interface DateTimePickerHostGetters {
  readonly formatLocale: string | undefined;
  readonly textLocale: string;
  readonly translated: boolean;
  readonly stepMinutes: number | undefined;
  readonly showsProblem: boolean;
  readonly multiple: boolean;
  readonly multiplePeriods: boolean;
  readonly rangeTimeValues: WarDateTimePickerRangeTimes;
  readonly input: HTMLInputElement | null;
  readonly off: boolean;
  readonly locked: boolean;
  readonly periodMode: boolean;
  readonly periodOptions: PeriodOptions;
  readonly firstDayOfWeekValid: boolean;
  readonly formatOptions: FormatOptions;
  readonly twoDigitYearOptions: TwoDigitYearOptions;
  readonly withSeconds: boolean;
  readonly native: boolean;
  readonly segmented: boolean;
  readonly panelCount: number;
  readonly scrollTotal: number;
  readonly annotated: boolean;
}
