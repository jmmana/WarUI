// ---- F07 / F15: parse, format, matrix -------------------------------------------------

/** Parses typed text into HH:MM, or undefined when it is not a time. */
export function parseTimeInput(
  text: string,
  o: { strict?: boolean } = {},
): string | undefined {
  const re = o.strict
    ? /^(\d{2}):(\d{2})$/
    : /^\s*(\d{1,2})[:.]?(\d{2})\s*([ap])?\.?m?\.?\s*$/i;
  const m = re.exec(text);
  if (!m) return undefined;
  let h = Number(m[1]);
  const min = Number(m[2]);
  const mer = (m[3] ?? '').toLowerCase();
  if (mer) {
    if (h < 1 || h > 12) return undefined;
    h = (h % 12) + (mer === 'p' ? 12 : 0);
  }
  if (h > 23 || min > 59) return undefined;
  return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
}

/** Formats a HH:MM value as a locale label. */
export function formatTimeLabel(
  value: string,
  o: { locale?: string; hourCycle?: 'h12' | 'h23' } = {},
): string {
  const [h, m] = value.split(':').map(Number) as [number, number];
  return new Intl.DateTimeFormat(o.locale ?? 'en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hourCycle: o.hourCycle ?? 'h23',
    timeZone: 'UTC',
  }).format(Date.UTC(2024, 0, 1, h, m));
}

/** Returns how a time value renders for each locale and hour cycle. */
export function getLocaleMatrix(
  locales: readonly string[],
  cycles: readonly ('h12' | 'h23')[],
  value = '14:30',
): {
  locale: string;
  hourCycle: string;
  text: string;
  dir: string;
  numbering: string;
}[] {
  return locales.flatMap((locale) =>
    cycles.map((hourCycle) => {
      const l = new Intl.Locale(locale) as Intl.Locale & {
        getTextInfo?: () => { direction: string };
        textInfo?: { direction: string };
      };
      const dir =
        (l.getTextInfo?.() ?? l.textInfo)?.direction ??
        (/^(ar|he|fa|ur)/.test(locale) ? 'rtl' : 'ltr');
      return {
        locale,
        hourCycle,
        text: formatTimeLabel(value, { locale, hourCycle }),
        dir,
        numbering: new Intl.NumberFormat(locale).resolvedOptions()
          .numberingSystem,
      };
    }),
  );
}


// ---- F08: validation ------------------------------------------------------------------

export class TimeFieldModel {
  value: string | null = null;
  touched = false;
  dirty = false;
  private readonly initial: string | null;
  constructor(
    private readonly o: {
      required?: boolean;
      minTime?: string;
      maxTime?: string;
      validators?: ((v: string | null) => string | undefined)[];
      initial?: string | null;
    } = {},
  ) {
    this.initial = o.initial ?? null;
    this.value = this.initial;
  }
  set(v: string | null): void {
    this.value = v;
    this.dirty = v !== this.initial;
  }
  blur(): void {
    this.touched = true;
  }
  reset(): void {
    this.value = this.initial;
    this.touched = false;
    this.dirty = false;
  }
  get errors(): string[] {
    const e: string[] = [];
    if (this.o.required && this.value === null) e.push('required');
    if (this.value !== null && this.o.minTime && this.value < this.o.minTime)
      e.push('minTime');
    if (this.value !== null && this.o.maxTime && this.value > this.o.maxTime)
      e.push('maxTime');
    for (const v of this.o.validators ?? []) {
      const msg = v(this.value);
      if (msg) e.push(msg);
    }
    return e;
  }
}


// ---- F09: keyboard contract -------------------------------------------------------------

/** Returns the time value after one key press steps the hour or minute. */
export function getKeyboardStep(
  value: string,
  key: string,
  o: { minuteStep?: number; pageStep?: number; segment: 'hour' | 'minute' } = {
    segment: 'minute',
  },
): string {
  const [h, m] = value.split(':').map(Number) as [number, number];
  const delta =
    key === 'ArrowUp'
      ? 1
      : key === 'ArrowDown'
        ? -1
        : key === 'PageUp'
          ? (o.pageStep ?? 10)
          : key === 'PageDown'
            ? -(o.pageStep ?? 10)
            : 0;
  let total = h * 60 + m;
  if (o.segment === 'hour') total += delta * 60;
  else total += delta * (key.startsWith('Page') ? 1 : (o.minuteStep ?? 1));
  total = ((total % 1440) + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

/** Returns the segment that gets focus after an arrow key, wrapping when allowed. */
export function getNextSegment(
  order: readonly string[],
  current: string,
  key: 'ArrowLeft' | 'ArrowRight',
  wrap: boolean,
): string {
  const i = order.indexOf(current) + (key === 'ArrowRight' ? 1 : -1);
  if (i < 0) return wrap ? order[order.length - 1]! : order[0]!;
  if (i >= order.length) return wrap ? order[0]! : order[order.length - 1]!;
  return order[i]!;
}


// ---- F10: accessibility audit ---------------------------------------------------------------

/** Returns the accessibility issues found for a time field. */
export function getAccessibilityIssues(a: {
  ariaLabel?: string;
  ariaLabelledby?: string;
  hasLabel?: boolean;
  errors?: boolean;
  ariaDescribedby?: string;
  open?: boolean;
  popupRole?: string;
}): string[] {
  const out: string[] = [];
  if (!a.ariaLabel && !a.ariaLabelledby && !a.hasLabel)
    out.push('missing-accessible-name');
  if (a.errors && !a.ariaDescribedby) out.push('error-not-described');
  if (a.open && a.popupRole !== 'listbox' && a.popupRole !== 'dialog')
    out.push('popup-without-role');
  return out;
}
