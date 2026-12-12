import { calendarAllDayOccurrences } from './recurrence-ui.js';

/** Pure helpers for time zones, working time, week numbering and availability (A14). */

const WEEK_START_BY_REGION: Readonly<Record<string, number>> = {
  US: 0, CA: 0, MX: 0, BR: 0, JP: 0, IL: 0, IN: 0, AU: 1, DE: 1, FR: 1, GB: 1, ES: 1, IT: 1, EG: 6, SA: 6, AE: 6, IR: 6,
};

export interface CalendarWeekStartResult {
  /** 0 (Sunday) to 6 (Saturday). */
  day: number;
  source: 'option' | 'locale';
  /** Set when an invalid option was rejected. */
  warning?: string;
}

/** Resolves the first weekday: an explicit option wins, otherwise the locale default applies. */
export function calendarResolveWeekStart(locale: string, firstDayOfWeek?: number | null): CalendarWeekStartResult {
  let warning: string | undefined;
  if (firstDayOfWeek !== undefined && firstDayOfWeek !== null) {
    if (Number.isInteger(firstDayOfWeek) && firstDayOfWeek >= 0 && firstDayOfWeek <= 6) return { day: firstDayOfWeek, source: 'option' };
    warning = `firstDayOfWeek ${String(firstDayOfWeek)} is outside 0-6; using the locale default`;
  }
  let region: string | undefined;
  try {
    region = new Intl.Locale(locale).maximize().region;
  } catch {
    region = undefined;
  }
  const day = (region !== undefined ? WEEK_START_BY_REGION[region] : undefined) ?? 0;
  return warning === undefined ? { day, source: 'locale' } : { day, source: 'locale', warning };
}

/** Weekday numbers (0 Sunday) in column order for a first day. */
export function calendarWeekdayOrder(firstDay: number): number[] {
  const order = Array.from({ length: 7 }, (_, i) => (firstDay + i) % 7);
  return order;
}

/** First day of the week containing `date`, plus the 7-day visible range. */
export function calendarWeekRange(date: Date, firstDay: number): { start: Date; end: Date } {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate() - ((date.getDay() - firstDay + 7) % 7));
  return { start, end: new Date(start.getFullYear(), start.getMonth(), start.getDate() + 7) };
}

/** Leading days from the previous month needed before day 1 of a month. */
export function calendarLeadingDays(year: number, month: number, firstDay: number): number {
  return (new Date(year, month, 1).getDay() - firstDay + 7) % 7;
}

function zoneParts(date: Date, timeZone: string): Record<string, string> {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
  const p: Record<string, string> = {};
  for (const x of f.formatToParts(date)) p[x.type] = x.value;
  return p;
}

/** True when `timeZone` is a valid IANA identifier. */
export function calendarIsValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone });
    return true;
  } catch {
    return false;
  }
}

/** Offset of a zone from UTC at an instant, in minutes. */
export function calendarZoneOffsetMinutes(instant: Date, timeZone: string): number {
  const p = zoneParts(instant, timeZone);
  const asUtc = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), Number(p.hour), Number(p.minute), Number(p.second));
  return Math.round((asUtc - Math.floor(instant.getTime() / 1000) * 1000) / 60_000);
}

/** Wall-clock `YYYY-MM-DDTHH:mm` of an instant in a zone. */
export function calendarInstantToWall(instant: Date, timeZone: string): string {
  const p = zoneParts(instant, timeZone);
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

/** Accessible label for the time axis header, such as `Times shown in Europe/London, UTC+1`. */
export function calendarZoneAxisLabel(timeZone: string, instant: Date): string {
  const off = calendarZoneOffsetMinutes(instant, timeZone);
  const sign = off < 0 ? '-' : '+';
  const abs = Math.abs(off);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `Times shown in ${timeZone}, UTC${sign}${String(h)}${m ? `:${String(m).padStart(2, '0')}` : ''}`;
}

/** Validates a requested display zone; invalid ids keep the previous zone and report a warning. */
export function calendarSetDisplayZone(previous: string, next: string): { zone: string; changed: boolean; warning?: string } {
  if (!calendarIsValidTimeZone(next)) return { zone: previous, changed: false, warning: `Unknown time zone ${next}` };
  return { zone: next, changed: next !== previous };
}

export interface CalendarZonedEvent {
  start: Date;
  end: Date;
  startTimeZone?: string;
  endTimeZone?: string;
}

export interface CalendarEventZoneView {
  startWall: string;
  endWall: string;
  /** Real elapsed minutes, never the wall-clock difference. */
  durationMinutes: number;
  /** Secondary label such as `10:00 Asia/Tokyo`, or null when the zones match the display zone. */
  originalLabel: string | null;
  /** Set when an event zone is unknown; the display zone is used instead. */
  invalidZone: boolean;
}

/** Renders an event in the display zone while keeping its source zones for tooltips and labels. */
export function calendarEventZoneView(event: CalendarZonedEvent, displayZone: string, defaultEventZone?: string): CalendarEventZoneView {
  const pick = (z: string | undefined): string => z ?? defaultEventZone ?? displayZone;
  const sz = pick(event.startTimeZone);
  const ez = pick(event.endTimeZone ?? event.startTimeZone);
  const invalidZone = !calendarIsValidTimeZone(sz) || !calendarIsValidTimeZone(ez);
  const okS = calendarIsValidTimeZone(sz) ? sz : displayZone;
  const labelZone = okS !== displayZone ? okS : null;
  const originalLabel = invalidZone || labelZone === null ? null : `${calendarInstantToWall(event.start, labelZone).slice(11)} ${labelZone}`;
  return {
    startWall: calendarInstantToWall(event.start, displayZone),
    endWall: calendarInstantToWall(event.end, displayZone),
    durationMinutes: Math.round((event.end.getTime() - event.start.getTime()) / 60_000),
    originalLabel,
    invalidZone,
  };
}

/** Accessible name addition: display time first, then the original zone time when it differs. */
export function calendarEventZoneAria(view: CalendarEventZoneView): string {
  return view.originalLabel === null ? view.startWall.slice(11) : `${view.startWall.slice(11)}, originally ${view.originalLabel}`;
}

/** All instants whose wall clock in `timeZone` equals `wall` (`YYYY-MM-DDTHH:mm`): none in a DST gap, two when repeated. */
export function calendarWallToInstants(wall: string, timeZone: string): Date[] {
  const [d = '', t = '00:00'] = wall.split('T');
  const [y, mo, da] = d.split('-').map(Number) as [number, number, number];
  const [h, mi] = t.split(':').map(Number) as [number, number];
  const naive = Date.UTC(y, mo - 1, da, h, mi);
  const out = new Map<number, Date>();
  const offsets = new Set<number>();
  for (const probe of [naive - 86_400_000, naive, naive + 86_400_000]) offsets.add(calendarZoneOffsetMinutes(new Date(probe), timeZone));
  for (const o of offsets) {
    const cand = new Date(naive - o * 60_000);
    if (calendarInstantToWall(cand, timeZone) === wall) out.set(cand.getTime(), cand);
  }
  return [...out.values()].sort((a, b) => a.getTime() - b.getTime());
}

export interface CalendarFloatingView {
  /** Wall time shown, identical in every display zone. */
  wall: string;
  floating: true;
  /** Indicator text for the event. */
  indicator: string;
}

/** A floating event keeps its wall time in every zone and carries a visible indicator. */
export function calendarFloatingView(wall: string): CalendarFloatingView {
  return { wall, floating: true, indicator: 'Floating time' };
}

/** Resolves a floating wall time to an instant in the viewer zone (first match, null inside a gap). */
export function calendarFloatingInstant(wall: string, viewerZone: string): Date | null {
  return calendarWallToInstants(wall, viewerZone)[0] ?? null;
}

export interface CalendarZoneOption {
  id: string;
  label: string;
  offset: string;
}

/** Zone picker options with offsets, filtered by a search text and an optional predicate, sorted by offset then name. */
export function calendarZonePickerOptions(zones: readonly string[], instant: Date, query = '', filter?: (zone: string) => boolean): CalendarZoneOption[] {
  const q = query.trim().toLowerCase();
  return zones
    .filter((z) => calendarIsValidTimeZone(z))
    .filter((z) => (filter ? filter(z) : true))
    .map((id) => {
      const m = calendarZoneOffsetMinutes(instant, id);
      const abs = Math.abs(m);
      return { id, m, offset: `UTC${m < 0 ? '-' : '+'}${String(Math.floor(abs / 60)).padStart(2, '0')}:${String(abs % 60).padStart(2, '0')}` };
    })
    .filter((o) => q === '' || o.id.toLowerCase().replace(/_/g, ' ').includes(q) || o.offset.toLowerCase().includes(q))
    .sort((a, b) => a.m - b.m || a.id.localeCompare(b.id))
    .map((o) => ({ id: o.id, label: `${o.id.replace(/_/g, ' ')} (${o.offset})`, offset: o.offset }));
}

/** Swaps the primary zone with a secondary zone entry, keeping the others in order. */
export function calendarSwapZones(primary: string, secondary: readonly string[], index: number): { primary: string; secondary: string[] } {
  const next = secondary[index];
  if (next === undefined) return { primary, secondary: [...secondary] };
  return { primary: next, secondary: secondary.map((z, i) => (i === index ? primary : z)) };
}

/** Time axis column order: primary first for `start`, last for `end`. */
export function calendarAxisOrder(primary: string, secondary: readonly string[], position: 'start' | 'end'): string[] {
  return position === 'start' ? [primary, ...secondary] : [...secondary, primary];
}

export type CalendarDstGapPolicy = 'forward' | 'backward' | 'reject';

export interface CalendarGapResolution {
  instant: Date | null;
  /** Wall time actually used after adjustment. */
  wall: string | null;
  adjusted: boolean;
  error?: string;
}

/** Resolves a wall time that may fall in a spring-forward gap. */
export function calendarResolveDstGap(wall: string, timeZone: string, policy: CalendarDstGapPolicy = 'forward'): CalendarGapResolution {
  const found = calendarWallToInstants(wall, timeZone);
  const first = found[0];
  if (first) return { instant: first, wall, adjusted: false };
  if (policy === 'reject') return { instant: null, wall: null, adjusted: false, error: `${wall} does not exist in ${timeZone} (daylight saving gap)` };
  const [d = '', t = '00:00'] = wall.split('T');
  const [y, mo, da] = d.split('-').map(Number) as [number, number, number];
  const [h, mi] = t.split(':').map(Number) as [number, number];
  const base = Date.UTC(y, mo - 1, da, h, mi);
  for (let step = 1; step <= 180; step++) {
    const probe = new Date(base + (policy === 'forward' ? step : -step) * 60_000);
    const w = `${probe.toISOString().slice(0, 10)}T${probe.toISOString().slice(11, 16)}`;
    const hit = calendarWallToInstants(w, timeZone)[0];
    if (hit) return { instant: hit, wall: w, adjusted: true };
  }
  return { instant: null, wall: null, adjusted: false, error: 'No valid time near the gap' };
}

export interface CalendarDstTransition {
  kind: 'gap' | 'overlap';
  /** Local wall time at which the clock changes. */
  at: string;
  deltaMinutes: number;
}

/** Transition on a calendar day in a zone, for a marker on the grid; null when the day has none. */
export function calendarDstTransition(isoDate: string, timeZone: string): CalendarDstTransition | null {
  const [y, m, d] = isoDate.split('-').map(Number) as [number, number, number];
  let prev = calendarZoneOffsetMinutes(new Date(Date.UTC(y, m - 1, d, 0, 0) - 14 * 3_600_000), timeZone);
  for (let min = -14 * 60; min <= 38 * 60; min += 15) {
    const instant = new Date(Date.UTC(y, m - 1, d, 0, 0) + min * 60_000);
    const off = calendarZoneOffsetMinutes(instant, timeZone);
    if (off !== prev) {
      const wall = calendarInstantToWall(instant, timeZone);
      if (wall.slice(0, 10) === isoDate) return { kind: off > prev ? 'gap' : 'overlap', at: wall, deltaMinutes: Math.abs(off - prev) };
    }
    prev = off;
  }
  return null;
}

export type CalendarDstAmbiguityPolicy = 'first' | 'second' | 'prompt' | 'reject';

export interface CalendarAmbiguityResolution {
  instant: Date | null;
  /** Both candidates when the wall time repeats. */
  candidates: Date[];
  needsChoice: boolean;
  error?: string;
}

/** Resolves a wall time inside the fall-back repeated hour. */
export function calendarResolveDstAmbiguity(wall: string, timeZone: string, policy: CalendarDstAmbiguityPolicy = 'first'): CalendarAmbiguityResolution {
  const candidates = calendarWallToInstants(wall, timeZone);
  if (candidates.length < 2) return { instant: candidates[0] ?? null, candidates, needsChoice: false };
  if (policy === 'prompt') return { instant: null, candidates, needsChoice: true };
  if (policy === 'reject') return { instant: null, candidates, needsChoice: false, error: `${wall} is ambiguous in ${timeZone}` };
  return { instant: policy === 'second' ? (candidates[1] ?? null) : (candidates[0] ?? null), candidates, needsChoice: false };
}

/** Display label for a repeated hour such as `01:30 (2nd)`; plain time otherwise. */
export function calendarRepeatedHourLabel(instant: Date, timeZone: string): string {
  const wall = calendarInstantToWall(instant, timeZone);
  const all = calendarWallToInstants(wall, timeZone);
  const time = wall.slice(11);
  if (all.length < 2) return time;
  return `${time} (${all[0]?.getTime() === instant.getTime() ? '1st' : '2nd'})`;
}

export interface CalendarBusinessHoursInput {
  daysOfWeek: readonly number[];
  startTime: string;
  endTime: string;
}

export type CalendarMinuteWindow = readonly [start: number, end: number];

function hm(text: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(text);
  if (!m) return null;
  const v = Number(m[1]) * 60 + Number(m[2]);
  return v <= 1440 ? v : null;
}

/**
 * Business windows (minutes since local midnight) for `isoDate` in the display zone.
 * Hours are defined in `businessZone`; the display zone converts them, shifting across dates where needed.
 */
export function calendarBusinessWindows(hours: readonly CalendarBusinessHoursInput[], isoDate: string, businessZone: string, displayZone: string): CalendarMinuteWindow[] {
  const out: [number, number][] = [];
  for (const day of [-1, 0, 1]) {
    const [y, m, d] = isoDate.split('-').map(Number) as [number, number, number];
    const base = new Date(Date.UTC(y, m - 1, d + day));
    const bizDate = base.toISOString().slice(0, 10);
    const weekday = base.getUTCDay();
    for (const h of hours) {
      const s = hm(h.startTime);
      const e = hm(h.endTime);
      if (s === null || e === null || e <= s || !h.daysOfWeek.includes(weekday)) continue;
      const startWall = `${bizDate}T${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
      const si = calendarResolveDstGap(startWall, businessZone).instant;
      if (!si) continue;
      const ds = calendarInstantToWall(si, displayZone);
      const startMin = (Date.UTC(Number(ds.slice(0, 4)), Number(ds.slice(5, 7)) - 1, Number(ds.slice(8, 10))) - Date.UTC(y, m - 1, d)) / 60_000 + Number(ds.slice(11, 13)) * 60 + Number(ds.slice(14, 16));
      const a = Math.max(0, startMin);
      const b = Math.min(1440, startMin + (e - s));
      if (b > a) out.push([a, b]);
    }
  }
  out.sort((x, y) => x[0] - y[0]);
  const merged: [number, number][] = [];
  for (const w of out) {
    const last = merged[merged.length - 1];
    if (last && w[0] <= last[1]) last[1] = Math.max(last[1], w[1]);
    else merged.push([w[0], w[1]]);
  }
  return merged;
}

/** Non-working segments of a day: the complement of the working windows within `[0, 1440]`. */
export function calendarNonWorkingSegments(windows: readonly CalendarMinuteWindow[], dayMinutes = 1440): CalendarMinuteWindow[] {
  const out: [number, number][] = [];
  let cursor = 0;
  for (const [s, e] of [...windows].sort((a, b) => a[0] - b[0])) {
    if (s > cursor) out.push([cursor, s]);
    cursor = Math.max(cursor, e);
  }
  if (cursor < dayMinutes) out.push([cursor, dayMinutes]);
  return out;
}

/** Whether a whole day is shaded: a weekend with `shadeWeekends`, or a day with no working windows. */
export function calendarIsShadedDay(isoDate: string, windows: readonly CalendarMinuteWindow[], shadeWeekends: boolean, weekend: readonly number[] = [0, 6]): boolean {
  const [y, m, d] = isoDate.split('-').map(Number) as [number, number, number];
  if (shadeWeekends && weekend.includes(new Date(Date.UTC(y, m - 1, d)).getUTCDay())) return true;
  return windows.length === 0;
}

/** Weekdays shown as columns: working days only when `hideNonWorking`, in order from `firstDay`. */
export function calendarVisibleWeekdays(workingDays: readonly number[], hideNonWorking: boolean, firstDay: number): number[] {
  const order = calendarWeekdayOrder(firstDay);
  return hideNonWorking ? order.filter((d) => workingDays.includes(d)) : order;
}

/** Whether a date is a working day. */
export function calendarIsWorkingDay(isoDate: string, workingDays: readonly number[]): boolean {
  const [y, m, d] = isoDate.split('-').map(Number) as [number, number, number];
  return workingDays.includes(new Date(Date.UTC(y, m - 1, d)).getUTCDay());
}

export type CalendarResourceHoursMode = 'replace' | 'intersect' | 'union';

function mergeWindows(list: readonly CalendarMinuteWindow[]): CalendarMinuteWindow[] {
  const out: [number, number][] = [];
  for (const w of [...list].sort((a, b) => a[0] - b[0])) {
    const last = out[out.length - 1];
    if (last && w[0] <= last[1]) last[1] = Math.max(last[1], w[1]);
    else out.push([w[0], w[1]]);
  }
  return out;
}

/** Effective windows for a resource given the global windows. A resource without its own hours inherits the global ones. */
export function calendarResourceWindows(global: readonly CalendarMinuteWindow[], own: readonly CalendarMinuteWindow[] | undefined, mode: CalendarResourceHoursMode = 'replace'): CalendarMinuteWindow[] {
  if (own === undefined) return mergeWindows(global);
  if (mode === 'replace') return mergeWindows(own);
  if (mode === 'union') return mergeWindows([...global, ...own]);
  const out: [number, number][] = [];
  for (const [a, b] of mergeWindows(global))
    for (const [c, d] of mergeWindows(own)) {
      const s = Math.max(a, c);
      const e = Math.min(b, d);
      if (e > s) out.push([s, e]);
    }
  return mergeWindows(out);
}

export interface CalendarConstraintResult {
  allowed: boolean;
  /** Message for validationError when the interval leaves working time. */
  error?: string;
}

/** Checks that `[startMinute, endMinute)` of one day lies inside a single working window. */
export function calendarConstrainToWorking(windows: readonly CalendarMinuteWindow[], startMinute: number, endMinute: number, enabled = true): CalendarConstraintResult {
  if (!enabled) return { allowed: true };
  const ok = windows.some(([a, b]) => startMinute >= a && endMinute <= b);
  return ok ? { allowed: true } : { allowed: false, error: 'The event must stay inside working hours' };
}

/** Moves a start minute to the nearest window start/end so an event of `duration` fits, or null if nothing fits. */
export function calendarSnapIntoWorking(windows: readonly CalendarMinuteWindow[], startMinute: number, duration: number): number | null {
  let best: number | null = null;
  for (const [a, b] of windows) {
    if (b - a < duration) continue;
    const s = Math.min(Math.max(startMinute, a), b - duration);
    if (best === null || Math.abs(s - startMinute) < Math.abs(best - startMinute)) best = s;
  }
  return best;
}

export interface CalendarNavigationResult {
  date: string;
  /** True when the requested date was outside the valid range. */
  blocked: boolean;
  reason?: 'before-min' | 'after-max';
}

/** `gotoDate` with `minDate` / `maxDate`: clamps and reports a blocked navigation. */
export function calendarGotoDate(target: string, minDate?: string, maxDate?: string): CalendarNavigationResult {
  if (minDate !== undefined && target < minDate) return { date: minDate, blocked: true, reason: 'before-min' };
  if (maxDate !== undefined && target > maxDate) return { date: maxDate, blocked: true, reason: 'after-max' };
  return { date: target, blocked: false };
}

/** Whether the previous/next buttons stay enabled for a visible range `[start, end]`. */
export function calendarNavEnabled(visibleStart: string, visibleEnd: string, minDate?: string, maxDate?: string): { prev: boolean; next: boolean } {
  return { prev: minDate === undefined || visibleStart > minDate, next: maxDate === undefined || visibleEnd < maxDate };
}

export type CalendarDisabledRule = string | { from: string; to: string } | { weekday: number } | ((isoDate: string) => boolean);

/** `isDateDisabled`: dates, ranges, weekdays or a predicate. */
export function calendarIsDateDisabled(isoDate: string, rules: readonly CalendarDisabledRule[]): boolean {
  const [y, m, d] = isoDate.split('-').map(Number) as [number, number, number];
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return rules.some((r) => {
    if (typeof r === 'string') return r === isoDate;
    if (typeof r === 'function') return r(isoDate);
    if ('weekday' in r) return r.weekday === weekday;
    return isoDate >= r.from && isoDate <= r.to;
  });
}

/** Guard for dateClick and select: a selection touching a disabled date is rejected. */
export function calendarValidateSelection(startIso: string, endIso: string, rules: readonly CalendarDisabledRule[]): { ok: boolean; firstDisabled?: string } {
  const [y, m, d] = startIso.split('-').map(Number) as [number, number, number];
  for (let t = Date.UTC(y, m - 1, d); ; t += 86_400_000) {
    const iso = new Date(t).toISOString().slice(0, 10);
    if (iso > endIso) break;
    if (calendarIsDateDisabled(iso, rules)) return { ok: false, firstDisabled: iso };
  }
  return { ok: true };
}

export interface CalendarBlackout {
  start: string;
  end: string;
  reason?: string;
  resourceIds?: readonly string[];
}

/** Blackout periods covering an instant (ISO strings compare lexically) for an optional resource. */
export function calendarBlackoutsAt(blackouts: readonly CalendarBlackout[], instant: string, resourceId?: string): CalendarBlackout[] {
  return blackouts.filter((b) => instant >= b.start && instant < b.end && (b.resourceIds === undefined || (resourceId !== undefined && b.resourceIds.includes(resourceId))));
}

/** `isBlackout` for an interval: true when it overlaps any applicable blackout; also returns the reasons. */
export function calendarIsBlackout(blackouts: readonly CalendarBlackout[], start: string, end: string, resourceId?: string): { blocked: boolean; reasons: string[] } {
  const hits = blackouts.filter((b) => start < b.end && end > b.start && (b.resourceIds === undefined || (resourceId !== undefined && b.resourceIds.includes(resourceId))));
  return { blocked: hits.length > 0, reasons: hits.map((b) => b.reason ?? 'Unavailable') };
}

export interface CalendarHoliday {
  date: string;
  name: string;
  /** `public`, `observance`, `company` or a custom type. */
  type?: string;
}

/** Holidays on a date; with `treatAsNonWorking` the day also loses its working windows. */
export function calendarHolidaysOn(holidays: readonly CalendarHoliday[], isoDate: string): CalendarHoliday[] {
  return holidays.filter((h) => h.date === isoDate);
}

export function calendarHolidayWindows(windows: readonly CalendarMinuteWindow[], holidays: readonly CalendarHoliday[], isoDate: string, treatAsNonWorking = true, nonWorkingTypes: readonly string[] = ['public', 'company']): CalendarMinuteWindow[] {
  if (!treatAsNonWorking) return [...windows];
  return calendarHolidaysOn(holidays, isoDate).some((h) => nonWorkingTypes.includes(h.type ?? 'public')) ? [] : [...windows];
}

/** Label text for a day cell: holiday names joined. */
export function calendarHolidayLabel(holidays: readonly CalendarHoliday[], isoDate: string): string {
  return calendarHolidaysOn(holidays, isoDate).map((h) => h.name).join(', ');
}

export interface CalendarSpecialDay {
  date: string;
  /** Working windows for the day; replaces the regular ones. */
  hours?: readonly CalendarMinuteWindow[];
  /** `false` closes the day, `true` without `hours` keeps the regular windows. */
  working?: boolean;
  resourceIds?: readonly string[];
}

/** Applies special-day overrides to the regular windows for a date and optional resource. */
export function calendarApplySpecialDays(windows: readonly CalendarMinuteWindow[], specialDays: readonly CalendarSpecialDay[], isoDate: string, resourceId?: string): CalendarMinuteWindow[] {
  const hit = specialDays.filter((s) => s.date === isoDate && (s.resourceIds === undefined || (resourceId !== undefined && s.resourceIds.includes(resourceId)))).at(-1);
  if (!hit) return [...windows];
  if (hit.working === false) return [];
  return hit.hours ? mergeWindows(hit.hours) : [...windows];
}

export interface CalendarWorkingCalendar {
  id: string;
  parentId?: string;
  /** Hours by weekday (0 Sunday); a missing day inherits from the parent. `[]` closes the day. */
  weekly?: Readonly<Record<number, readonly CalendarMinuteWindow[]>>;
}

/** Resolves the windows for a weekday through the inheritance chain; detects cycles. */
export function calendarCalendarWindows(calendars: readonly CalendarWorkingCalendar[], calendarId: string, weekday: number): { windows: CalendarMinuteWindow[]; chain: string[]; cycle: boolean } {
  const chain: string[] = [];
  let id: string | undefined = calendarId;
  while (id !== undefined) {
    if (chain.includes(id)) return { windows: [], chain, cycle: true };
    chain.push(id);
    const cal: CalendarWorkingCalendar | undefined = calendars.find((c) => c.id === id);
    if (!cal) break;
    const own = cal.weekly?.[weekday];
    if (own !== undefined) return { windows: mergeWindows(own), chain, cycle: false };
    id = cal.parentId;
  }
  return { windows: [], chain, cycle: false };
}

export interface CalendarAvailabilityRule {
  /** Start day `YYYY-MM-DD`. */
  date: string;
  /** Optional RRULE such as `FREQ=WEEKLY;BYDAY=FR`. */
  recurrence?: string;
  /** Dates removed from the series. */
  exceptions?: readonly string[];
}

/** Expands an availability rule (special day or blackout) to concrete dates within `[from, to]`. */
export function calendarExpandAvailability(rule: CalendarAvailabilityRule, from: string, to: string): string[] {
  const exceptions = new Set(rule.exceptions ?? []);
  if (rule.recurrence === undefined) return rule.date >= from && rule.date <= to && !exceptions.has(rule.date) ? [rule.date] : [];
  return calendarAllDayOccurrences(rule.recurrence, rule.date, from, to, [...exceptions]);
}

export interface CalendarWeekNumber {
  week: number;
  /** The week-year, which can differ from the calendar year near January and December. */
  year: number;
}

function utcDay(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  return Date.UTC(y, m - 1, d) / 86_400_000;
}

/** ISO 8601 week number (Monday start, week 1 contains January 4). */
export function calendarIsoWeek(isoDate: string): CalendarWeekNumber {
  return calendarWeekNumber(isoDate, 1, 4);
}

/**
 * Week number for a first weekday and the minimal days in the first week.
 * ISO is `(1, 4)`; the US convention is `(0, 1)`.
 */
export function calendarWeekNumber(isoDate: string, firstDay: number, minimalDays: number): CalendarWeekNumber {
  const day = utcDay(isoDate);
  const year = new Date(day * 86_400_000).getUTCFullYear();
  const weekStartOf = (y: number): number => {
    const jan1 = Date.UTC(y, 0, 1) / 86_400_000;
    const dow = new Date(jan1 * 86_400_000).getUTCDay();
    const lead = (dow - firstDay + 7) % 7;
    const start = jan1 - lead;
    return 7 - lead >= minimalDays ? start : start + 7;
  };
  let y = year;
  if (day >= weekStartOf(year + 1)) y = year + 1;
  else if (day < weekStartOf(year)) y = year - 1;
  return { week: Math.floor((day - weekStartOf(y)) / 7) + 1, year: y };
}

/** Weekday-aware week number scheme: `iso`, `us` or `locale` (resolved from the locale). */
export function calendarWeekNumberFor(isoDate: string, scheme: 'iso' | 'us' | 'locale', locale = 'en-US', firstDayOfWeek?: number | null, minimalDays?: number): CalendarWeekNumber {
  if (scheme === 'iso') return calendarIsoWeek(isoDate);
  if (scheme === 'us') return calendarWeekNumber(isoDate, 0, 1);
  const first = calendarResolveWeekStart(locale, firstDayOfWeek).day;
  const min = minimalDays ?? (first === 1 ? 4 : 1);
  return calendarWeekNumber(isoDate, first, min);
}

export interface CalendarFiscalWeekOptions {
  /** `MM-DD` on which the fiscal year starts. */
  yearStart: string;
  /** `fixed` uses the date as is; a weekday number moves it to the first such weekday on or after it. */
  yearStartRule?: 'fixed' | number;
  /** Weeks per period of a 12-period year, such as `4-4-5`. */
  pattern?: '4-4-5' | '4-5-4' | '5-4-4';
}

export interface CalendarFiscalWeek {
  fiscalYear: number;
  fiscalWeek: number;
  period: number;
  weekInPeriod: number;
  label: string;
}

function fiscalStart(year: number, o: CalendarFiscalWeekOptions): number {
  const [mm, dd] = o.yearStart.split('-').map(Number) as [number, number];
  const base = Date.UTC(year, mm - 1, dd) / 86_400_000;
  if (o.yearStartRule === undefined || o.yearStartRule === 'fixed') return base;
  const dow = new Date(base * 86_400_000).getUTCDay();
  return base + ((o.yearStartRule - dow + 7) % 7);
}

/** Fiscal week and period for a date; the year is named after the calendar year in which it ends. */
export function calendarFiscalWeek(isoDate: string, o: CalendarFiscalWeekOptions): CalendarFiscalWeek {
  const day = utcDay(isoDate);
  const cy = new Date(day * 86_400_000).getUTCFullYear();
  let startYear = cy;
  if (day < fiscalStart(cy, o)) startYear = cy - 1;
  const start = fiscalStart(startYear, o);
  const fiscalWeek = Math.floor((day - start) / 7) + 1;
  const [a, b, c] = (o.pattern ?? '4-4-5').split('-').map(Number) as [number, number, number];
  const lengths = [a, b, c, a, b, c, a, b, c, a, b, c];
  let remaining = fiscalWeek;
  let period = 1;
  for (const len of lengths) {
    if (remaining <= len) break;
    remaining -= len;
    period += 1;
  }
  if (period > 12) {
    period = 12;
    remaining = fiscalWeek - (lengths.reduce((s, n) => s + n, 0) - (lengths[11] ?? 0));
  }
  const fiscalYear = o.yearStart === '01-01' ? startYear : startYear + 1;
  return { fiscalYear, fiscalWeek, period, weekInPeriod: remaining, label: `FY${String(fiscalYear)} P${String(period)} W${String(fiscalWeek)}` };
}

export type CalendarWeekNumberProvider = (weekStartIso: string) => string | number | null | Promise<string | number | null>;

/** Resolves week labels with a custom provider; failures and nulls fall back to the default. */
export async function calendarWeekLabels(weekStarts: readonly string[], provider: CalendarWeekNumberProvider, fallback: (weekStartIso: string) => string): Promise<string[]> {
  return Promise.all(
    weekStarts.map(async (w) => {
      try {
        const v = await provider(w);
        return v === null ? fallback(w) : String(v);
      } catch {
        return fallback(w);
      }
    }),
  );
}

export type CalendarWindowsProvider = (isoDate: string) => readonly CalendarMinuteWindow[];

function splitWall(wall: string): { date: string; minute: number } {
  const [date = '', t = '00:00'] = wall.split('T');
  return { date, minute: hm(t) ?? 0 };
}

function addDay(isoDate: string, n: number): string {
  return new Date((utcDay(isoDate) + n) * 86_400_000).toISOString().slice(0, 10);
}

function wallOf(date: string, minute: number): string {
  return `${date}T${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;
}

/** `isWorkingTime` for a wall instant (`YYYY-MM-DDTHH:mm`). */
export function calendarIsWorkingTime(provider: CalendarWindowsProvider, wall: string): boolean {
  const { date, minute } = splitWall(wall);
  return provider(date).some(([a, b]) => minute >= a && minute < b);
}

/** `addWorkingDuration`: the wall instant reached after `minutes` of working time. Null if none within 366 days. */
export function calendarAddWorkingDuration(provider: CalendarWindowsProvider, wall: string, minutes: number): string | null {
  let { date, minute } = splitWall(wall);
  let left = minutes;
  for (let i = 0; i < 366; i++) {
    for (const [a, b] of provider(date)) {
      const s = Math.max(a, minute);
      if (b <= s) continue;
      if (b - s >= left) return wallOf(date, s + left);
      left -= b - s;
    }
    date = addDay(date, 1);
    minute = 0;
  }
  return null;
}

/** `getNextAvailableSlots`: up to `count` slots of `duration` minutes, stepping by `step`, avoiding busy intervals. */
export function calendarNextAvailableSlots(provider: CalendarWindowsProvider, from: string, duration: number, count: number, busy: readonly { start: string; end: string }[] = [], step = 30): { start: string; end: string }[] {
  const out: { start: string; end: string }[] = [];
  let { date, minute } = splitWall(from);
  minute = Math.ceil(minute / step) * step;
  for (let i = 0; i < 366 && out.length < count; i++) {
    for (const [a, b] of provider(date)) {
      for (let s = Math.max(a, minute); s + duration <= b && out.length < count; s += step) {
        const start = wallOf(date, s);
        const end = wallOf(date, s + duration);
        if (!busy.some((x) => start < x.end && end > x.start)) out.push({ start, end });
      }
    }
    date = addDay(date, 1);
    minute = 0;
  }
  return out;
}

export type CalendarDateFormat = 'utc' | 'offset' | 'wall';

function offsetText(minutes: number): string {
  const abs = Math.abs(minutes);
  return `${minutes < 0 ? '-' : '+'}${String(Math.floor(abs / 60)).padStart(2, '0')}:${String(abs % 60).padStart(2, '0')}`;
}

/** Serializes an instant: UTC `Z`, wall time plus offset, or all-day dates / floating wall times. */
export function calendarSerializeInstant(instant: Date, timeZone: string, format: CalendarDateFormat, allDay = false): string {
  const wall = calendarInstantToWall(instant, timeZone);
  if (allDay) return wall.slice(0, 10);
  if (format === 'utc') return instant.toISOString();
  if (format === 'wall') return wall;
  return `${wall}${offsetText(calendarZoneOffsetMinutes(instant, timeZone))}`;
}

/** Parses `Z`, offset, all-day date or wall text; wall text is read in `timeZone`. Returns null when unparsable. */
export function calendarParseInstant(text: string, timeZone: string): Date | null {
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return calendarWallToInstants(`${text}T00:00`, timeZone)[0] ?? null;
  if (/(Z|[+-]\d{2}:\d{2})$/.test(text)) {
    const d = new Date(text);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const m = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})/.exec(text);
  return m?.[1] ? (calendarResolveDstGap(m[1], timeZone).instant ?? null) : null;
}

/** Serialize then parse: the instant must survive unchanged. */
export function calendarRoundTrips(instant: Date, timeZone: string, format: CalendarDateFormat): boolean {
  const parsed = calendarParseInstant(calendarSerializeInstant(instant, timeZone, format), timeZone);
  return parsed !== null && parsed.getTime() === instant.getTime();
}
