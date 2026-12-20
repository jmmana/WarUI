import { periodBounds, weekNumber, weekSystem } from '@warlockcode/warui-core/datetime/period';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { dayProblem } from './day-rules.js';
import { safeLocale, toDigits, translate } from './strings.js';
import { handleSystem } from './date-time-picker-api-events.js';
import { handleWarnOnce } from './date-time-picker-validation.js';
import { getPeriodOptions } from './date-time-picker-periods.js';
import { handleRules } from './date-time-picker-constraints.js';

/** Executes weekendDays for WarDateTimePicker. */
export function handleWeekendDays(host: DateTimePickerHost): number[] {
  const locale = new Intl.Locale(getFormatLocale(host) ?? host.i18n.locale);
  const info = locale as unknown as {
    getWeekInfo?: () => { weekend?: number[] };
    weekInfo?: { weekend?: number[] };
  };
  const days = info.getWeekInfo?.().weekend ?? info.weekInfo?.weekend;
  return (days ?? [6, 7]).map((d) => d % 7);
}

/** Executes numberSystem for WarDateTimePicker. */
export function handleNumberSystem(host: DateTimePickerHost) {
  const grid = handleSystem(host);
  if (host.weekNumberMode === 'iso') return weekSystem('iso');
  if (host.weekNumberMode === 'locale')
    return {
      weekStartsOn: grid.weekStartsOn,
      minimalDaysInFirstWeek:
        host.minimalDaysInFirstWeek ?? handleLocaleWeek(host)?.minimalDays ?? 1,
    };
  return grid;
}

/** Executes weekLabel for WarDateTimePicker. */
export function handleWeekLabel(host: DateTimePickerHost, week: { wall: number }[]): { text: string; week: number; weekYear: number; } {
  const system = handleNumberSystem(host);
  const grid = handleSystem(host);
  let anchor = week[0]?.wall ?? 0;
  if (host.weekNumberMode === 'iso') {
    if (grid.weekStartsOn !== 1)
      handleWarnOnce(host, 'isoWeekStart', 'war-date-time-picker: ISO week numbers use the Thursday of each row when the week does not start on Monday');
    anchor = week[(4 - grid.weekStartsOn + 7) % 7]?.wall ?? anchor;
  }
  const n = weekNumber(anchor, system);
  const custom = host.weekNumberFn?.(week.map((c) => new Date(c.wall)));
  return { text: String(custom ?? n.week), ...n };
}

/** Executes onWeekNumber for WarDateTimePicker. */
export function handleWeekNumber(host: DateTimePickerHost, week: { wall: number }[], n: { week: number; weekYear: number },) {
  const dates: Date[] = [];
  const disabledDates: Date[] = [];
  for (const c of week) {
    const bounds = periodBounds('date', c.wall, getPeriodOptions(host));
    (host.blocked(bounds.start, bounds.end) ||
    dayProblem(c.wall, handleRules(host))
      ? disabledDates
      : dates
    ).push(new Date(c.wall));
  }
  host.emit('week-number-click', {
    weekNumber: n.week,
    weekYear: n.weekYear,
    dates,
    disabledDates,
  });
  if (host.selectWeekOnWeekNumberClick && host.mode === 'week' && week[0])
    host.pickCell('day', week[0].wall);
}

/** Computes formatLocale for WarDateTimePicker. */
export function getFormatLocale(host: DateTimePickerHost): string | undefined {
  if (host.locale === undefined) return undefined;
  return safeLocale(host.locale === 'auto' ? host.i18n.locale : host.locale);
}

/** Computes textLocale for WarDateTimePicker. */
export function getTextLocale(host: DateTimePickerHost): string {
  return host.uiLocale ?? getFormatLocale(host) ?? host.i18n.locale;
}

/** Computes translated for WarDateTimePicker. */
export function getTranslated(host: DateTimePickerHost): boolean {
  return !!(host.localizedUi || host.uiLocale || host.messages);
}

/** Executes text for WarDateTimePicker. */
export function handleText(host: DateTimePickerHost, key: string, values: Record<string, string | number> = {}): string {
  return translate(key, getTextLocale(host), values, {
    overrides: host.messages,
    packs: host.packs,
    fallback: host.fallbackLocale,
    onMissing: (missing, locale) => {
      const id = `${locale}:${missing}`;
      if (host.missingReported.has(id)) return;
      host.missingReported.add(id);
      host.emit('missing-translation', { key: missing, locale });
    },
  });
}

/** Executes ui for WarDateTimePicker. */
export function handleUi(host: DateTimePickerHost, key: string, fallback: string, values: Record<string, string | number> = {},): string {
  return getTranslated(host) ? host.text(key, values) : fallback;
}

/** Executes loadPack for WarDateTimePicker. */
export function loadPack(host: DateTimePickerHost): void {
  const load = host.loadMessages;
  const locale = getTextLocale(host);
  if (!load || host.packRequested.has(locale)) return;
  host.packRequested.add(locale);
  void load(locale).then(
    (pack) => {
      host.packs.set(locale, pack);
      host.requestUpdate();
      host.emit('messages-loaded', { locale });
    },
    () => host.packRequested.delete(locale),
  );
}

/** Executes digits for WarDateTimePicker. */
export function handleDigits(host: DateTimePickerHost, text: string): string {
  return toDigits(text, host.numberingSystem);
}

/** Computes firstDayOfWeekValid for WarDateTimePicker. */
export function getFirstDayOfWeekValid(host: DateTimePickerHost): boolean {
  const v = host.firstDayOfWeek;
  if (v === undefined || v === null) return false;
  if (Number.isInteger(v) && v >= 0 && v <= 6) return true;
  handleWarnOnce(host, 'firstDayOfWeek', `war-date-time-picker: firstDayOfWeek must be an integer 0-6, got ${String(v)}; the locale default is used`);
  return false;
}

type WeekInfo = { firstDay: number; minimalDays: number };

const SATURDAY_REGIONS = ['AE', 'AF', 'BH', 'DZ', 'EG', 'IQ', 'IR', 'JO', 'KW', 'LY', 'OM', 'QA', 'SD', 'SY'];
const SUNDAY_REGIONS = ['US', 'CA', 'MX', 'BR', 'JP', 'IL', 'IN', 'AU', 'ZA', 'KR', 'PH', 'TW'];

/** Reads the week info from the Intl locale when the runtime supports it. */
function getIntlWeekInfo(locale: string): WeekInfo | undefined {
  try {
    const l = new Intl.Locale(locale) as Intl.Locale & {
      getWeekInfo?: () => WeekInfo;
      weekInfo?: WeekInfo;
    };
    const info = l.getWeekInfo?.() ?? l.weekInfo;
    if (info)
      return { firstDay: info.firstDay % 7, minimalDays: info.minimalDays };
  } catch {
    // fall through to the static table
  }
  return undefined;
}

/** Looks the week info up by region in the static table. */
function getRegionWeekInfo(locale: string): WeekInfo | undefined {
  const region = locale.split('-')[1]?.toUpperCase();
  if (region && SATURDAY_REGIONS.includes(region))
    return { firstDay: 6, minimalDays: 1 };
  if (region && SUNDAY_REGIONS.includes(region))
    return { firstDay: 0, minimalDays: 1 };
  return undefined;
}

/** Executes localeWeek for WarDateTimePicker. */
export function handleLocaleWeek(host: DateTimePickerHost): WeekInfo | undefined {
  const locale = getFormatLocale(host);
  if (!locale) return undefined;
  const provided = host.weekInfoProvider?.(locale);
  if (provided)
    return {
      firstDay: provided.firstDay % 7,
      minimalDays: provided.minimalDays ?? 1,
    };
  return getIntlWeekInfo(locale) ?? getRegionWeekInfo(locale);
}

/** Executes resolvedFirstDay for WarDateTimePicker. */
export function handleResolvedFirstDay(host: DateTimePickerHost): number | undefined {
  if (getFirstDayOfWeekValid(host)) return host.firstDayOfWeek;
  if (host.weekStartsOn !== undefined) return host.weekStartsOn;
  return host.weekNumbering === 'custom'
    ? handleLocaleWeek(host)?.firstDay
    : undefined;
}

/** Executes meridiemLabelsValid for WarDateTimePicker. */
export function handleMeridiemLabelsValid(host: DateTimePickerHost): boolean {
  const labels = host.dayPeriodLabels ?? host.meridiemLabels;
  if (!labels) return false;
  if (labels.am.trim() === '' || labels.am === labels.pm) {
    handleWarnOnce(host, 'meridiem-labels', 'WarDateTimePicker: meridiemLabels must have different, non-empty am and pm text; using the locale labels.');
    return false;
  }
  return true;
}
