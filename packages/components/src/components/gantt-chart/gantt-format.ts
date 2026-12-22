import { DAY_MS } from '@warlockcode/warui-core/datetime/period-views';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { lookupMessage } from '../../base/messages.js';

const dates = new Map<string, Intl.DateTimeFormat>();

/** A cached date format that reads day numbers as UTC. */
function getDateFormat(
  locale: string,
  options: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormat {
  const key = locale + JSON.stringify(options);
  let format = dates.get(key);
  if (!format)
    dates.set(
      key,
      (format = new Intl.DateTimeFormat(locale, {
        ...options,
        timeZone: 'UTC',
      })),
    );
  return format;
}

/** The texts, dates and numbers of one locale. */
export class GanttFormat {
  readonly locale: string;
  constructor(locale: string | undefined) {
    this.locale = resolveLocale(locale);
  }

  text(key: string, values: Record<string, string | number> = {}): string {
    return lookupMessage(`ganttChart${key}`, this.locale, values);
  }

  day(day: number, options: Intl.DateTimeFormatOptions): string {
    return getDateFormat(this.locale, options).format(day * DAY_MS);
  }

  date(day: number): string {
    return this.day(day, { day: 'numeric', month: 'short', year: 'numeric' });
  }

  number(value: number): string {
    return new Intl.NumberFormat(this.locale).format(value);
  }

  percent(value: number): string {
    return new Intl.NumberFormat(this.locale, { style: 'percent' }).format(
      value / 100,
    );
  }
}
