import { minutesOfText, durationMinutes } from './time-rules.js';

/** A time of day as `HH:mm`. */
export type WarTimePickerRangeTime = string;


export interface WarTimePickerRangeValue {
  start: WarTimePickerRangeTime | null;
  end: WarTimePickerRangeTime | null;
  /** 1 when the end falls on the next day. */
  endDayOffset: 0 | 1;
}


export interface WarTimePickerRangePreset {
  id: string;
  label?: string;
  description?: string;
  icon?: string;
  range?: { start: WarTimePickerRangeTime; end: WarTimePickerRangeTime };
  resolve?: (now: Date) => {
    start: WarTimePickerRangeTime;
    end: WarTimePickerRangeTime;
  };
}


export type WarTimePickerRangeDurationFormat =
  'short' | 'long' | 'clock' | 'decimal' | 'iso';

export type WarTimePickerRangeSwapBehavior =
  'swap' | 'invalid' | 'overnight' | 'none';


export interface WarTimePickerRangeBlocked {
  start: WarTimePickerRangeTime;
  end: WarTimePickerRangeTime;
  label?: string;
}


export interface WarTimePickerRangeResult<T = unknown> {
  ok: boolean;
  value?: T;
  error?: string;
}


export interface WarTimePickerRangeValidity {
  startMissing: boolean;
  endMissing: boolean;
  belowMinDuration: boolean;
  aboveMaxDuration: boolean;
  outOfBounds: boolean;
  custom: boolean;
  valid: boolean;
}


export interface WarTimePickerRangeOptions {
  mode?: 'range' | 'multiple';
  linkedConstraints?: boolean;
  allowEqualStartEnd?: boolean;
  minTime?: string;
  maxTime?: string;
  startMinTime?: string;
  startMaxTime?: string;
  endMinTime?: string;
  endMaxTime?: string;
  /** Minutes or an ISO 8601 duration. */
  minDuration?: number | string;
  maxDuration?: number | string;
  defaultDuration?: number | string;
  preserveDurationOnStartChange?: boolean;
  allowOvernight?: boolean;
  swapBehavior?: WarTimePickerRangeSwapBehavior;
  durationFormat?: WarTimePickerRangeDurationFormat;
  decimalPrecision?: number;
  locale?: string;
  showOptionDuration?: boolean;
  renderDuration?: (context: {
    minutes: number;
    start: string;
    end: string;
    text: string;
  }) => string;
  presets?: WarTimePickerRangePreset[];
  now?: () => Date;
  blockedRanges?: WarTimePickerRangeBlocked[];
  preventSpanningBlocked?: boolean;
  highlightRange?: boolean;
  keyboardShortcuts?: Record<string, string> | false;
  rangeShiftStep?: number;
  announcements?: boolean;
  announcementPoliteness?: 'polite' | 'assertive';
  announcementDebounce?: number;
  getAnnouncementText?: (kind: string, text: string) => string | undefined;
  messages?: Record<string, string>;
  required?: boolean;
  startName?: string;
  endName?: string;
  name?: string;
  validate?: (value: WarTimePickerRangeValue) => string | null | undefined;
  /** Multiple mode. */
  sortValues?: boolean;
  allowDuplicates?: boolean;
  maxSelections?: number;
  minSelections?: number;
  /** Minutes between two chosen times. */
  minGap?: number;
  defaultValue?: { start?: string; end?: string; values?: string[] };
}


export const DAY = 1440;

/** Wraps minutes into the range of one day, so -30 becomes 1410. */
export const getWrappedMinutes = (n: number): number => ((n % DAY) + DAY) % DAY;


export const DEFAULT_PRESETS: WarTimePickerRangePreset[] = [
  { id: 'morning', label: 'Morning', range: { start: '06:00', end: '12:00' } },
  {
    id: 'afternoon',
    label: 'Afternoon',
    range: { start: '12:00', end: '18:00' },
  },
  { id: 'evening', label: 'Evening', range: { start: '18:00', end: '22:00' } },
];


export const DEFAULT_MESSAGES: Record<string, string> = {
  complete: 'Range {start} to {end}, {duration}',
  cleared: 'Range cleared',
  swap: 'Start and end swapped: {start} to {end}',
  violation: 'Not allowed: {reason}',
  preset: '{label} applied',
  count: '{count} times selected',
  cannotMoveLater: 'Cannot move later',
  cannotMoveEarlier: 'Cannot move earlier',
};


export const DEFAULT_SHORTCUTS: Record<string, string> = {
  'Alt+ArrowRight': 'shiftLater',
  'Alt+ArrowLeft': 'shiftEarlier',
  'Alt+ArrowUp': 'extend',
  'Alt+ArrowDown': 'shrink',
  'Alt+Backspace': 'clear',
};


/** Parses an HH:mm or duration text into minutes, or null when empty or invalid. */
export const parseRangeMinutes = (text: string | null | undefined): number | null => {
  if (!text) return null;
  const m = minutesOfText(text);
  return m === undefined ? null : m;
};

/** Returns a minutes option as a number from a number or a duration text. */
export const getMinutesOption = (
  value: number | string | undefined,
): number | undefined =>
  typeof value === 'number'
    ? value
    : value === undefined
      ? undefined
      : (durationMinutes(value) ?? minutesOfText(value));


/** Formats a number of minutes in one of the documented duration formats. */
export function formatRangeDuration(
  minutes: number,
  format: WarTimePickerRangeDurationFormat = 'short',
  locale?: string,
  precision = 1,
): string {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  if (format === 'iso')
    return `PT${h > 0 ? `${String(h)}H` : ''}${m > 0 || h === 0 ? `${String(m)}M` : ''}`;
  if (format === 'clock') return `${String(h)}:${String(m).padStart(2, '0')}`;
  const unit = (
    value: number,
    name: 'hour' | 'minute',
    display: 'narrow' | 'long',
  ): string => {
    try {
      return new Intl.NumberFormat(locale, {
        style: 'unit',
        unit: name,
        unitDisplay: display,
      }).format(value);
    } catch {
      return `${String(value)} ${name === 'hour' ? 'h' : 'min'}`;
    }
  };
  if (format === 'decimal') {
    const factor = 10 ** precision;
    const value = Math.floor((minutes / 60) * factor + 0.5 + 1e-9) / factor;
    return new Intl.NumberFormat(locale, {
      style: 'unit',
      unit: 'hour',
      unitDisplay: 'short',
      minimumFractionDigits: precision,
      maximumFractionDigits: precision,
    }).format(value);
  }
  const display = format === 'long' ? 'long' : 'narrow';
  return [
    h > 0 ? unit(h, 'hour', display) : '',
    m > 0 || h === 0 ? unit(m, 'minute', display) : '',
  ]
    .filter(Boolean)
    .join(' ');
}


/** Option defaults applied under the options passed to the controller. */
export const DEFAULT_RANGE_OPTIONS: WarTimePickerRangeOptions = {
    mode: 'range',
    linkedConstraints: true,
    allowEqualStartEnd: true,
    swapBehavior: 'none',
    durationFormat: 'short',
    decimalPrecision: 1,
    announcementDebounce: 300,
    announcementPoliteness: 'polite',
    rangeShiftStep: 15,
    sortValues: true,
};
