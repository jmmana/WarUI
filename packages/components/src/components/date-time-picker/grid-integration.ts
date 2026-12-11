/** Grid, scheduler and dashboard integration logic for the date picker (pure). */

const DAY = 86_400_000;
const wall = (iso: string): number =>
  Date.parse(`${iso.slice(0, 10)}T00:00:00Z`);
const toIso = (w: number): string => new Date(w).toISOString().slice(0, 10);
const addDays = (iso: string, n: number): string => toIso(wall(iso) + n * DAY);

export type CommitPath = 'enter' | 'tab' | 'pick' | 'blur' | 'cell-click';
export type EditStartTrigger = 'dblclick' | 'enter' | 'f2' | 'type';

/** Cell editor state machine: commit/cancel semantics and layered Escape. */
export class CellEditor {
  editing = false;
  popupOpen = false;
  original: string | null;
  value: string | null;
  seed = '';
  committedBy: CommitPath | null = null;
  constructor(
    value: string | null,
    private readonly validate?: (v: string | null) => string | null,
  ) {
    this.original = value;
    this.value = value;
  }
  start(trigger: EditStartTrigger, seed = ''): void {
    this.editing = true;
    this.seed = trigger === 'type' ? seed : '';
    this.committedBy = null;
  }
  validateNow(): string | null {
    return this.validate?.(this.value) ?? null;
  }
  openPopup(): void {
    if (this.editing) this.popupOpen = true;
  }
  setValue(v: string | null): void {
    this.value = v;
  }
  commit(path: CommitPath): { ok: boolean; error?: string } {
    if (!this.editing) return { ok: false };
    const error = this.validate?.(this.value) ?? null;
    if (error) return { ok: false, error };
    this.editing = false;
    this.popupOpen = false;
    this.original = this.value;
    this.committedBy = path;
    return { ok: true };
  }
  /** First Escape closes the popup only; the second cancels and restores the original value. */
  escape(): 'popup-closed' | 'cancelled' | 'none' {
    if (!this.editing) return 'none';
    if (this.popupOpen) {
      this.popupOpen = false;
      return 'popup-closed';
    }
    this.value = this.original;
    this.editing = false;
    return 'cancelled';
  }
}

/** Which keys the editor owns while editing; everything else reaches grid navigation. */
export function keyOwner(
  key: string,
  editing: boolean,
  popupOpen: boolean,
): 'editor' | 'grid' | 'start-editing' {
  if (!editing)
    return key.length === 1 || key === 'F2' || key === 'Enter'
      ? 'start-editing'
      : 'grid';
  if (key === 'Tab' || key === 'Enter' || key === 'Escape') return 'grid';
  if (popupOpen) return 'editor';
  return key === 'ArrowLeft' ||
    key === 'ArrowRight' ||
    key === 'Backspace' ||
    key.length === 1
    ? 'editor'
    : 'grid';
}

export type CellType = 'date' | 'iso' | 'isoDateTime' | 'epoch';
export function toCellValue(
  iso: string,
  type: CellType,
): Date | string | number {
  if (type === 'date') return new Date(`${iso}T00:00:00Z`);
  if (type === 'epoch') return wall(iso);
  return type === 'isoDateTime' ? `${iso}T00:00:00` : iso;
}
export function fromCellValue(
  value: Date | string | number,
  type: CellType,
): string {
  if (type === 'date') return (value as Date).toISOString().slice(0, 10);
  if (type === 'epoch') return toIso(value as number);
  return (value as string).slice(0, 10);
}

/** Row-dependent constraints; block keeps the editor open, revert restores the old value. */
export function validateCell<Row>(
  value: string | null,
  row: Row,
  rules: {
    min?: (r: Row) => string | undefined;
    max?: (r: Row) => string | undefined;
    disabled?: (iso: string, r: Row) => boolean;
  },
): string | null {
  if (!value) return null;
  const min = rules.min?.(row),
    max = rules.max?.(row);
  if (min && value < min) return `Date must be on or after ${min}`;
  if (max && value > max) return `Date must be on or before ${max}`;
  if (rules.disabled?.(value, row)) return 'This date is not available';
  return null;
}

/** Date-time cell: snaps time to the step and formats on a 12 or 24-hour clock. */
export function snapCellTime(minutes: number, step: number): number {
  return Math.round(minutes / step) * step;
}
export function formatCellTime(
  minutes: number,
  opts: { hour12?: boolean; seconds?: boolean } = {},
): string {
  const h = Math.floor(minutes / 60) % 24,
    m = minutes % 60;
  const two = (n: number) => String(n).padStart(2, '0');
  const sec = opts.seconds ? ':00' : '';
  if (!opts.hour12) return `${two(h)}:${two(m)}${sec}`;
  return `${h % 12 === 0 ? 12 : h % 12}:${two(m)}${sec} ${h < 12 ? 'AM' : 'PM'}`;
}

/** Full-row editing: editors commit together or cancel together; one invalid editor blocks all. */
export class RowEdit {
  readonly editors = new Map<string, CellEditor>();
  add(column: string, editor: CellEditor): void {
    this.editors.set(column, editor);
    editor.start('enter');
  }
  commitAll(): { ok: boolean; errors: Record<string, string> } {
    const errors: Record<string, string> = {};
    for (const [k, e] of this.editors) {
      const err = e.validateNow();
      if (err) errors[k] = err;
    }
    if (Object.keys(errors).length) return { ok: false, errors };
    for (const e of this.editors.values()) e.commit('enter');
    return { ok: true, errors };
  }
  cancelAll(): void {
    for (const e of this.editors.values()) {
      e.escape();
      if (e.editing) e.escape();
    }
  }
}

export type DateOperator =
  | 'equals'
  | 'notEqual'
  | 'before'
  | 'after'
  | 'onOrBefore'
  | 'onOrAfter'
  | 'between'
  | 'blank'
  | 'notBlank';
export interface DateFilter {
  op: DateOperator;
  value?: string;
  end?: string;
  inclusiveStart?: boolean;
  inclusiveEnd?: boolean;
  nullMatches?: boolean;
}

/** Day-level comparison, so time components never affect results; blank handling is explicit. */
export function matchDateFilter(cell: string | null, f: DateFilter): boolean {
  if (f.op === 'blank') return cell === null || cell === '';
  if (f.op === 'notBlank') return !!cell;
  if (!cell) return f.nullMatches ?? false;
  const d = cell.slice(0, 10),
    v = f.value?.slice(0, 10);
  switch (f.op) {
    case 'equals':
      return d === v;
    case 'notEqual':
      return d !== v;
    case 'before':
      return !!v && d < v;
    case 'after':
      return !!v && d > v;
    case 'onOrBefore':
      return !!v && d <= v;
    case 'onOrAfter':
      return !!v && d >= v;
    case 'between': {
      const e = f.end?.slice(0, 10);
      const lo = !v || (f.inclusiveStart === false ? d > v : d >= v);
      const hi = !e || (f.inclusiveEnd === false ? d < e : d <= e);
      return lo && hi;
    }
    default:
      return false;
  }
}

export type RelativePreset =
  | 'today'
  | 'yesterday'
  | 'last7'
  | 'thisMonth'
  | 'lastQuarter'
  | { nextDays: number };
/** Presets resolve against `now` at evaluation time, so a saved filter stays relative. */
export function resolvePreset(
  preset: RelativePreset,
  now: string,
): { start: string; end: string } {
  if (typeof preset === 'object')
    return { start: now, end: addDays(now, preset.nextDays) };
  switch (preset) {
    case 'today':
      return { start: now, end: now };
    case 'yesterday':
      return { start: addDays(now, -1), end: addDays(now, -1) };
    case 'last7':
      return { start: addDays(now, -6), end: now };
    case 'thisMonth': {
      const y = Number(now.slice(0, 4)),
        m = Number(now.slice(5, 7));
      return { start: `${now.slice(0, 7)}-01`, end: toIso(Date.UTC(y, m, 0)) };
    }
    case 'lastQuarter': {
      const y = Number(now.slice(0, 4)),
        q = Math.floor((Number(now.slice(5, 7)) - 1) / 3);
      const startMonth = ((q - 1 + 4) % 4) * 3,
        year = q === 0 ? y - 1 : y;
      return {
        start: toIso(Date.UTC(year, startMonth, 1)),
        end: toIso(Date.UTC(year, startMonth + 3, 0)),
      };
    }
  }
}

/** Floating filter text: a single date or the short range syntax `a..b`. */
export function parseFloatingInput(text: string): DateFilter | null {
  const t = text.trim();
  const iso = /^\d{4}-\d{2}-\d{2}$/;
  const range = t.split('..');
  if (range.length === 2 && iso.test(range[0]!) && iso.test(range[1]!))
    return { op: 'between', value: range[0], end: range[1] };
  return iso.test(t) ? { op: 'equals', value: t } : null;
}
export function createDebouncer(
  schedule: (fn: () => void, ms: number) => unknown,
  cancel: (h: unknown) => void,
  ms: number,
) {
  let handle: unknown;
  return (fn: () => void) => {
    if (handle !== undefined) cancel(handle);
    handle = schedule(fn, ms);
  };
}

/** Timezone-explicit server model; relative presets go as tokens or as resolved ranges. */
export function serializeFilterModel(
  f: DateFilter & { preset?: RelativePreset },
  timeZone: string,
  mode: 'token' | 'resolved',
  now: string,
) {
  if (f.preset !== undefined) {
    return {
      type: 'date',
      timeZone,
      ...(mode === 'token'
        ? { preset: f.preset }
        : { op: 'between', ...resolvePreset(f.preset, now) }),
    };
  }
  return {
    type: 'date',
    timeZone,
    op: f.op,
    from: f.value ?? null,
    to: f.end ?? null,
    inclusive: [f.inclusiveStart ?? true, f.inclusiveEnd ?? true],
  };
}

/** Persisted/shareable state: stable JSON in a URL-safe parameter; presets stay relative. */
export function encodeFilterState(
  key: string,
  f: DateFilter & { preset?: RelativePreset },
): string {
  return `${key}=${encodeURIComponent(JSON.stringify(f))}`;
}
export function decodeFilterState(
  query: string,
  key: string,
): (DateFilter & { preset?: RelativePreset }) | null {
  const hit = query
    .replace(/^\?/, '')
    .split('&')
    .find((p) => p.startsWith(`${key}=`));
  if (!hit) return null;
  try {
    return JSON.parse(
      decodeURIComponent(hit.slice(key.length + 1)),
    ) as DateFilter;
  } catch {
    return null;
  }
}

/** Paste from spreadsheets: parse each line with the column rule; failures are reported with row numbers. */
export function parsePaste(
  text: string,
  parse: (s: string) => string | null,
): { values: Array<string | null>; errors: number[] } {
  const lines = text.split(/\r?\n/).filter((l) => l.trim() !== '');
  const values = lines.map((l) => parse(l.trim()));
  return {
    values,
    errors: values.flatMap((v, i) => (v === null ? [i + 1] : [])),
  };
}
/** Fill handle: extends a date by day, week or month. */
export function fillSeries(
  start: string,
  unit: 'day' | 'week' | 'month',
  count: number,
): string[] {
  return Array.from({ length: count }, (_, i) => {
    if (unit === 'month') {
      const y = Number(start.slice(0, 4)),
        m = Number(start.slice(5, 7)) - 1 + i,
        d = Number(start.slice(8, 10));
      const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
      return toIso(Date.UTC(y, m, Math.min(d, last)));
    }
    return addDays(start, i * (unit === 'week' ? 7 : 1));
  });
}

/** Linked start/end columns; keepDuration shifts the end when the start moves. */
export function linkRange(
  range: { start: string; end: string },
  edit: 'start' | 'end',
  value: string,
  keepDuration = false,
): { start: string; end: string } {
  if (edit === 'start') {
    const span = Math.round((wall(range.end) - wall(range.start)) / DAY);
    if (keepDuration) return { start: value, end: addDays(value, span) };
    return { start: value, end: range.end < value ? value : range.end };
  }
  return { start: range.start > value ? value : range.start, end: value };
}

/** Picker and scheduler stay in sync in both directions. */
export function createSchedulerLink(initial: { start: string; end: string }) {
  let visible = initial;
  const listeners: Array<(r: { start: string; end: string }) => void> = [];
  return {
    get visible() {
      return visible;
    },
    pick(day: string, span = 6): void {
      visible = { start: day, end: addDays(day, span) };
      listeners.forEach((l) => l(visible));
    },
    schedulerNavigated(range: { start: string; end: string }): void {
      visible = range;
      listeners.forEach((l) => l(visible));
    },
    subscribe(fn: (r: { start: string; end: string }) => void): void {
      listeners.push(fn);
    },
  };
}

/** Event density per day from a calendar or scheduler source. */
export function eventDensity(
  events: Array<{ start: string; end?: string }>,
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const e of events) {
    for (
      let d = e.start.slice(0, 10);
      d <= (e.end ?? e.start).slice(0, 10);
      d = addDays(d, 1)
    )
      out[d] = (out[d] ?? 0) + 1;
  }
  return out;
}
export const densityMarker = (count: number): string =>
  count === 0 ? '' : count < 3 ? '•'.repeat(count) : String(count);

/** One range source feeding many widgets; every subscriber sees every change once. */
export function createRangeSource(initial: { start: string; end: string }) {
  let range = initial;
  const subs = new Map<string, (r: { start: string; end: string }) => void>();
  return {
    subscribe(id: string, fn: (r: { start: string; end: string }) => void) {
      subs.set(id, fn);
      fn(range);
    },
    set(next: { start: string; end: string }) {
      range = next;
      subs.forEach((fn) => fn(range));
    },
    get range() {
      return range;
    },
  };
}
export function comparisonRange(
  range: { start: string; end: string },
  kind: 'previous' | 'lastYear',
): { start: string; end: string } {
  if (kind === 'previous') {
    const days = Math.round((wall(range.end) - wall(range.start)) / DAY) + 1;
    return {
      start: addDays(range.start, -days),
      end: addDays(range.start, -1),
    };
  }
  const shift = (iso: string) =>
    `${Number(iso.slice(0, 4)) - 1}${iso.slice(4)}`;
  return { start: shift(range.start), end: shift(range.end) };
}

/** Shared locale/zone/calendar context consumed by every component. */
export function createEcosystemConfig(initial: {
  locale: string;
  timeZone: string;
  calendar: string;
}) {
  let cfg = initial;
  const subs: Array<(c: typeof cfg) => void> = [];
  return {
    get config() {
      return cfg;
    },
    update(patch: Partial<typeof cfg>) {
      cfg = { ...cfg, ...patch };
      subs.forEach((s) => s(cfg));
    },
    subscribe(fn: (c: typeof cfg) => void) {
      subs.push(fn);
    },
    format(iso: string): string {
      return new Intl.DateTimeFormat(cfg.locale, {
        timeZone: 'UTC',
        dateStyle: 'medium',
        calendar: cfg.calendar,
      }).format(new Date(`${iso}T00:00:00Z`));
    },
  };
}

export type Lifecycle = 'edit-start' | 'commit' | 'cancel' | 'error' | 'filter';
/** Live-region text for the edit and filter lifecycle. */
export function lifecycleAnnouncement(
  event: Lifecycle,
  detail: {
    column?: string;
    value?: string | null;
    error?: string;
    count?: number;
  } = {},
): string {
  const col = detail.column ?? 'date';
  switch (event) {
    case 'edit-start':
      return `Editing ${col}`;
    case 'commit':
      return `${col} set to ${detail.value ?? 'empty'}`;
    case 'cancel':
      return `Edit cancelled, ${col} restored to ${detail.value ?? 'empty'}`;
    case 'error':
      return `${col} invalid: ${detail.error}`;
    case 'filter':
      return `Filter applied, ${detail.count ?? 0} rows shown`;
  }
}

/** Parse cache for large grids: each distinct text is parsed once. */
export function createParseCache(parse: (s: string) => string | null) {
  const cache = new Map<string, string | null>();
  const stats = { hits: 0, misses: 0 };
  return {
    stats,
    parse(s: string) {
      if (cache.has(s)) {
        stats.hits++;
        return cache.get(s)!;
      }
      stats.misses++;
      const v = parse(s);
      cache.set(s, v);
      return v;
    },
  };
}
