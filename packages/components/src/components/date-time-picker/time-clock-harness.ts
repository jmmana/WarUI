/**
 * Testing and developer-experience toolkit for the time picker: clock mocking, a consumer
 * harness, dev-mode warnings, an event inspector, locale matrices, stable selectors,
 * migration and changelog data, a licence check, a benchmark harness and sandbox
 * serialisation. Nothing here touches the network.
 */

// ---- F05 / F12: clock -------------------------------------------------------------

export interface TimeClock {
  now(): number;
  setNow(ms: number): void;
  advance(ms: number): void;
  freeze(): void;
  unfreeze(): void;
  readonly frozen: boolean;
}

/** Creates a controllable clock that can be frozen, set and advanced. */
export function createTimeClock(
  start = Date.UTC(2024, 0, 1, 10, 0),
): TimeClock {
  let current = start;
  let isFrozen = false;
  return {
    now: () => current,
    setNow: (ms) => void (current = ms),
    advance: (ms) => void (current += ms),
    freeze: () => void (isFrozen = true),
    unfreeze: () => void (isFrozen = false),
    get frozen() {
      return isFrozen;
    },
  };
}

/** "Now" as HH:mm, rounded to the step (nowRounding). */
export function getNowTime(
  clock: TimeClock,
  step = 1,
  rounding: 'nearest' | 'floor' | 'ceil' = 'nearest',
  timeZone = 'UTC',
): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone,
  }).format(clock.now());
  const [h, m] = parts.split(':').map(Number) as [number, number];
  const total = h * 60 + m;
  const q = total / step;
  const rounded =
    Math.round(
      (rounding === 'floor'
        ? Math.floor(q)
        : rounding === 'ceil'
          ? Math.ceil(q)
          : Math.round(q)) * step,
    ) % 1440;
  return `${String(Math.floor(rounded / 60)).padStart(2, '0')}:${String(rounded % 60).padStart(2, '0')}`;
}

/** Wall time in a zone at an instant, with a DST flag from the zone offset change. */
export function getWallTimeIn(
  ms: number,
  timeZone: string,
): { time: string; offsetMinutes: number } {
  const f = (t: number) =>
    new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
      timeZone,
    }).format(t);
  const wall = f(ms);
  const [h, m] = wall.split(':').map(Number) as [number, number];
  const utc = new Date(ms);
  return {
    time: wall,
    offsetMinutes: h * 60 + m - (utc.getUTCHours() * 60 + utc.getUTCMinutes()),
  };
}

/** Returns whether the day springs forward and the offsets before and after the change. */
export function getDstGap(
  timeZone: string,
  day: string,
): { springForward: boolean; before: number; after: number } {
  const noon = (d: string) =>
    getWallTimeIn(Date.parse(`${d}T12:00:00Z`), timeZone).offsetMinutes;
  const prev = new Date(Date.parse(`${day}T00:00:00Z`) - 86_400_000)
    .toISOString()
    .slice(0, 10);
  const before = noon(prev);
  const after = noon(day);
  return { springForward: after > before, before, after };
}


// ---- F06 / F16: harness and selectors -----------------------------------------------

export interface HarnessTarget {
  open?(): void;
  close?(): void;
  setTime(t: string): void;
  getValue(): unknown;
  getAttribute?(name: string): string | null;
}

export class TimePickerHarness {
  readonly calls: string[] = [];
  constructor(private readonly target: HarnessTarget) {}
  open(): this {
    this.calls.push('open');
    this.target.open?.();
    return this;
  }
  close(): this {
    this.calls.push('close');
    this.target.close?.();
    return this;
  }
  setTime(t: string): this {
    this.calls.push(`setTime ${t}`);
    this.target.setTime(t);
    return this;
  }
  /** Types text as a user would and commits it. */
  typeText(text: string): this {
    this.calls.push(`typeText ${text}`);
    const m = /^(\d{1,2}):?(\d{2})\s*([ap]m)?$/i.exec(text.trim());
    if (m) {
      let h = Number(m[1]);
      if (m[3]) h = (h % 12) + (m[3].toLowerCase() === 'pm' ? 12 : 0);
      this.target.setTime(`${String(h).padStart(2, '0')}:${m[2]}`);
    }
    return this;
  }
  selectHour(h: number): this {
    const [, m] = this.getHourMinute();
    return this.setTime(
      `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`,
    );
  }
  selectMinute(m: number): this {
    const [h] = this.getHourMinute();
    return this.setTime(
      `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`,
    );
  }
  selectPeriod(period: 'AM' | 'PM'): this {
    const [h, m] = this.getHourMinute();
    const base = h % 12;
    return this.setTime(
      `${String(base + (period === 'PM' ? 12 : 0)).padStart(2, '0')}:${String(m).padStart(2, '0')}`,
    );
  }
  getValue(): unknown {
    return this.target.getValue();
  }
  private getHourMinute(): [number, number] {
    const m = /^(\d{2}):(\d{2})/.exec(String(this.getValue()));
    return [Number(m?.[1] ?? 0), Number(m?.[2] ?? 0)];
  }
}

export const timeTestParts = [
  'input',
  'hour',
  'minute',
  'period',
  'toggle',
  'panel',
  'option',
] as const;

/** Returns the CSS selector of a picker part, optionally scoped by test id. */
export function getTestSelector(
  part: (typeof timeTestParts)[number],
  testId?: string,
): string {
  return `${testId ? `[data-testid="${testId}"] ` : ''}[part~="${part}"]`;
}
