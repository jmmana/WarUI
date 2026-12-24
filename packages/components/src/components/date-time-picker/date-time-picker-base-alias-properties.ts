import type { PropertyDeclarations } from 'lit';
import { DateTimePickerDefaultsPropertiesBase } from './date-time-picker-base-defaults-properties.js';
import type { WarDateTimePickerKeyCommandEvent } from './key-command.js';
import type { WarDateTimePickerKeyBindingIssue } from './keymap-validate.js';

/** Range length, period, segment step and key command options. */
export class DateTimePickerAliasPropertiesBase extends DateTimePickerDefaultsPropertiesBase {
  static override properties: PropertyDeclarations = {
    minRangeDays: { type: Number, attribute: 'min-range-days' },
    maxRangeDays: { type: Number, attribute: 'max-range-days' },
    rangeInclusive: { attribute: false },
    rangeDisabledPolicy: { attribute: 'range-disabled-policy' },
    periodMultiple: { type: Boolean, attribute: 'period-multiple' },
    segmentOverflow: { attribute: 'segment-overflow' },
    segmentLargeStep: { attribute: false },
    platform: { attribute: 'platform' },
    onKeyCommand: { attribute: false },
    onKeyBindingWarning: { attribute: false },
  };

  /** Fewest days of a range; wins over `minRangeLength` and disables the ends that break it. */
  declare minRangeDays: number | undefined;
  /** Most days of a range; wins over `maxRangeLength`. */
  declare maxRangeDays: number | undefined;
  /** `true` counts days, `false` nights; wins over `rangeUnit`. */
  declare rangeInclusive: boolean | undefined;
  /** A range over disabled days; wins over `allowDisabledInRange` and `contiguousOnly`. */
  declare rangeDisabledPolicy: 'allow' | 'block' | 'truncate' | undefined;
  /** Several weeks, months, quarters or years, with Shift for a span: wins over `selection`. */
  declare periodMultiple: boolean | undefined;
  /** A segment at its limit; `carry` is `segmentWrap="roll"`. Wins over `segmentWrap`. */
  declare segmentOverflow: 'wrap' | 'carry' | 'clamp' | undefined;
  /** The step of Shift with an arrow, one number or one per segment. */
  declare segmentLargeStep:
    number | Partial<Record<string, number>> | undefined;
  /** What `Mod` means; by default the platform of the browser. */
  declare platform: 'mac' | 'windows' | 'linux' | undefined;
  /** Runs before each keyboard command of the calendar. */
  declare onKeyCommand: ((event: WarDateTimePickerKeyCommandEvent) => void) | undefined;
  /** Hears each problem of `keyBindings` once, in development mode. */
  declare onKeyBindingWarning:
    ((issue: WarDateTimePickerKeyBindingIssue) => void) | undefined;
}
