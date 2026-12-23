import type { ToolbarMessages, WarButtonGroupOption, WarButtonGroupDateRange } from './button-group-toolbar-patterns.js';

/** Default quick date range options. */
export function defaultRangeOptions(
  messages: Pick<
    ToolbarMessages,
    'rangeDay' | 'rangeWeek' | 'rangeMonth' | 'rangeCustom'
  >,
): WarButtonGroupOption[] {
  return [
    {
      value: 'day',
      label: messages.rangeDay,
      data: { preset: 'day', days: 1 },
    },
    {
      value: 'week',
      label: messages.rangeWeek,
      data: { preset: 'week', days: 7 },
    },
    {
      value: 'month',
      label: messages.rangeMonth,
      data: { preset: 'month', days: 30 },
    },
    {
      value: 'custom',
      label: messages.rangeCustom,
      data: { preset: 'custom' },
    },
  ];
}


const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;


function parseIsoDate(raw: string | null | undefined): Date | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  const match = ISO_DATE_RE.exec(trimmed);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}


function toIsoDate(date: Date): string {
  const year = String(date.getUTCFullYear()).padStart(4, '0');
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}


function formatRangeDisplay(
  start: Date,
  end: Date,
  locale?: string,
): string {
  try {
    const formatter = new Intl.DateTimeFormat(locale || undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    });
    const first = formatter.format(start);
    const second = formatter.format(end);
    return first === second ? first : `${first} – ${second}`;
  } catch {
    const first = toIsoDate(start);
    const second = toIsoDate(end);
    return first === second ? first : `${first} – ${second}`;
  }
}


/**
 * Resolves and validates a preset or custom date range. Rejects malformed
 * calendar dates and inverted ranges (`start > end`) with `valid: false`.
 */
export function resolveDateRange(
  preset: string | null | undefined,
  customStart?: string | null,
  customEnd?: string | null,
  referenceDate?: Date,
  locale?: string,
  extraData?: unknown,
): WarButtonGroupDateRange {
  const normalizedPreset =
    typeof preset === 'string' && preset.trim() ? preset.trim() : null;
  if (!normalizedPreset) {
    return {
      preset: null,
      start: null,
      end: null,
      valid: false,
      data: extraData,
    };
  }

  if (normalizedPreset === 'custom') {
    const start = parseIsoDate(customStart);
    const end = parseIsoDate(customEnd);
    if (!start || !end || start.getTime() > end.getTime()) {
      return {
        preset: 'custom',
        start: customStart?.trim() || null,
        end: customEnd?.trim() || null,
        valid: false,
        data: extraData,
      };
    }
    return applyResolveDateRange(start, end, locale, extraData);
  }

  const { daysBack, ref } = computeRef(referenceDate, normalizedPreset, extraData);

  if (daysBack === null) {
    return {
      preset: normalizedPreset,
      start: null,
      end: null,
      valid: extraData !== undefined,
      data: extraData,
    };
  }

  return computeStart(ref, daysBack, normalizedPreset, locale, extraData);
}


/** Applies resolve date range for resolveDateRange. */
function applyResolveDateRange(start: Date, end: Date, locale: string | undefined, extraData: unknown): WarButtonGroupDateRange {
  return {
    preset: 'custom',
    start: toIsoDate(start),
    end: toIsoDate(end),
    valid: true,
    label: formatRangeDisplay(start, end, locale),
    data: extraData ?? { preset: 'custom', start: toIsoDate(start), end: toIsoDate(end) },
  };
}

/** Computes start for resolveDateRange. */
function computeStart(ref: Date, daysBack: number, normalizedPreset: string, locale: string | undefined, extraData: unknown) {
  const start = new Date(ref.getTime());
  start.setUTCDate(start.getUTCDate() - daysBack);
  return {
    preset: normalizedPreset,
    start: toIsoDate(start),
    end: toIsoDate(ref),
    valid: true,
    label: formatRangeDisplay(start, ref, locale),
    data: extraData ?? {
      preset: normalizedPreset,
      start: toIsoDate(start),
      end: toIsoDate(ref),
    },
  };
}

/** Computes ref for resolveDateRange. */
function computeRef(referenceDate: Date | undefined, normalizedPreset: string, extraData: unknown) {
  const ref = referenceDate && !Number.isNaN(referenceDate.getTime())
    ? new Date(
      Date.UTC(
        referenceDate.getUTCFullYear(),
        referenceDate.getUTCMonth(),
        referenceDate.getUTCDate()
      )
    )
    : new Date(
      Date.UTC(
        new Date().getUTCFullYear(),
        new Date().getUTCMonth(),
        new Date().getUTCDate()
      )
    );

  const daysBack = normalizedPreset === 'day'
    ? 0
    : normalizedPreset === 'week'
      ? 6
      : normalizedPreset === 'month'
        ? 29
        : typeof (extraData as { days?: unknown; } | undefined)?.days === 'number'
          ? Math.max(0, Math.floor((extraData as { days: number; }).days) - 1)
          : null;
  return { daysBack, ref };
}

// ---- Roving tabindex navigation (F06) ----

/**
 * Computes the next focusable index for roving toolbar navigation, respecting
 * orientation, RTL direction, disabled items, Home/End, and wrapping.
 */
export function nextRovingIndex(
  items: readonly { disabled: boolean }[],
  currentIndex: number,
  key: string,
  axis: 'x' | 'y',
  direction: 'ltr' | 'rtl',
  wrap: boolean,
): number {
  const enabled = items
    .map((item, index) => (item.disabled ? -1 : index))
    .filter((index) => index >= 0);
  if (enabled.length === 0) return -1;

  if (key === 'Home') return enabled[0]!;
  if (key === 'End') return enabled.at(-1)!;

  let step = 0;
  if (axis === 'x') {
    if (key === 'ArrowRight') step = direction === 'rtl' ? -1 : 1;
    else if (key === 'ArrowLeft') step = direction === 'rtl' ? 1 : -1;
  } else {
    if (key === 'ArrowDown') step = 1;
    else if (key === 'ArrowUp') step = -1;
  }
  if (step === 0) return -1;

  const pos = enabled.indexOf(currentIndex);
  if (pos === -1) return step > 0 ? enabled[0]! : enabled.at(-1)!;

  const nextPos = pos + step;
  if (nextPos < 0) return wrap ? enabled.at(-1)! : enabled[0]!;
  if (nextPos >= enabled.length) return wrap ? enabled[0]! : enabled.at(-1)!;
  return enabled[nextPos]!;
}


// ---- Typeahead and shortcuts (F07) ----

export interface ParsedShortcut {
  mod: boolean;
  ctrl: boolean;
  meta: boolean;
  alt: boolean;
  shift: boolean;
  key: string;
  canonical: string;
}
