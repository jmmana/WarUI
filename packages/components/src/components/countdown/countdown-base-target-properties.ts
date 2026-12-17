import type { PropertyDeclarations } from 'lit';
import { CountdownBaseFormatProperties } from './countdown-base-format-properties.js';

/** Same value as `DEFAULT_INTERVAL` of countdown-constants; kept literal here so the manifest default is the same as before the split. */
const DEFAULT_INTERVAL = 1000;

/** Target, duration, time zone and clock properties of the countdown.
 *
 * @attr {string} target - Date and time to count to: ISO string (read in `time-zone` when it has no offset), timestamp in ms. The property also accepts a `Date`.
 * @attr {string} duration - Span to count down from after `start()`: milliseconds or a value such as `5m`, `90s`, `2h`.
 * @attr {string} direction - (property `countDirection`) `down` (default) or `up` (elapsed time since `target` or `start()`).
 * @attr {string} time-zone - IANA zone used to read a target without an offset. Unknown zones fall back to the system zone.
 * @attr {string} server-time - Server timestamp or ISO value captured against the local clock when set; the difference is applied as a live offset. Must be supplied by the app.
 * @attr {string} offset - Extra correction in ms (negative allowed) added to the clock.
 * @attr {string} repeat - Restart toward the next occurrence of the target: `daily | weekly | monthly | month-end | yearly`.
 * @attr {string} announce-at - Seconds, comma separated, at which a polite announcement is made (for example `3600,600,60,10,0`). Empty by default: nothing is announced.
 * @attr {string} interval - Tick interval in ms (default 1000).
 * @attr {string} now - Manual clock in ms; when set the real time is ignored and the host drives time.
 * @attr {boolean} autostart - Start a duration or stopwatch when connected.
 * @attr {string} label - Accessible name of the timer.
 */
export abstract class CountdownBaseTargetProperties extends CountdownBaseFormatProperties {
  static override properties: PropertyDeclarations = {
    target: {},

    duration: {},

    countDirection: { attribute: 'direction', reflect: true },

    timeZone: { attribute: 'time-zone' },

    serverTime: { attribute: 'server-time' },

    offset: {},

    repeat: { reflect: true },

    announceAt: { attribute: 'announce-at' },

    interval: {},

    now: {
      converter: {
        fromAttribute: (value: string | null) =>
          value === null || value.trim() === '' ? undefined : Number(value),
      },
    },

    autostart: { type: Boolean },

    label: {},

    workCalendar: { attribute: false },
  };

  declare target: string | number | Date | undefined;

  declare duration: number | string | undefined;

  declare countDirection: 'down' | 'up';

  declare timeZone: string | undefined;

  declare serverTime: string | number | Date | undefined;

  declare offset: number | string | undefined;

  declare repeat:
    'daily' | 'weekly' | 'monthly' | 'month-end' | 'yearly' | undefined;

  declare announceAt: string | number[];

  declare interval: number | string;

  declare now: number | Date | (() => number) | undefined;

  declare autostart: boolean;

  declare label: string | undefined;

  declare workCalendar:
    | {
        days?: readonly number[];
        shifts?: readonly string[];
        holidays?: readonly string[];
      }
    | undefined;

  constructor() {
    super();
    this.countDirection = 'down';
    this.announceAt = '';
    this.interval = DEFAULT_INTERVAL;
    this.autostart = false;
  }

}
