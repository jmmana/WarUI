/** Turns the switch on at `schedule` and shows the time. */
import type { WarSwitch } from '../war-switch.js';

interface SwitchInternals {
  schedule: string;
  dateFormat: Intl.DateTimeFormatOptions | undefined;
  timeZone: string;
  calendar: string;
  numberingSystem: string;
  activeLocale: string;
  now(): number;
  msg(key: string, values?: Record<string, string | number>): string;
  setChecked(value: boolean): void;
}

const timers = new WeakMap<object, ReturnType<typeof setTimeout>>();

const internals = (host: WarSwitch) => host as unknown as SwitchInternals;

export function text(host: WarSwitch): string {
  const h = internals(host);
  const at = Date.parse(h.schedule);
  if (!h.schedule || !Number.isFinite(at)) return '';
  const options: Intl.DateTimeFormatOptions = {
    ...(h.dateFormat ?? { dateStyle: 'medium', timeStyle: 'short' }),
    ...(h.timeZone ? { timeZone: h.timeZone } : {}),
    ...(h.calendar ? { calendar: h.calendar } : {}),
    ...(h.numberingSystem ? { numberingSystem: h.numberingSystem } : {}),
  };
  let formatted: string;
  try {
    formatted = new Intl.DateTimeFormat(h.activeLocale, options).format(at);
  } catch {
    formatted = new Intl.DateTimeFormat('en').format(at);
  }
  return h.msg('switchScheduledFor', { when: formatted });
}

/** Timers cannot wait longer than 32 bits of milliseconds, so long waits are chained. */
function arm(host: WarSwitch, at: number): void {
  const h = internals(host);
  const wait = at - h.now();
  timers.set(
    host,
    setTimeout(
      () => {
        if (wait > 2_147_483_647) arm(host, at);
        else h.setChecked(true);
      },
      Math.min(wait, 2_147_483_647),
    ),
  );
}

export function stop(host: WarSwitch): void {
  clearTimeout(timers.get(host));
}

export function sync(host: WarSwitch): void {
  stop(host);
  const h = internals(host);
  const at = Date.parse(h.schedule);
  if (h.schedule && Number.isFinite(at) && at > h.now()) arm(host, at);
}
