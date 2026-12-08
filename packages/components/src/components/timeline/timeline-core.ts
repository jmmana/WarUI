/** Pure timeline model: normalising, ordering, expansion, analysis and files. */

export interface WarTimelineAction {
  id: string;
  label: string;
  href?: string;
}
export interface WarTimelineComment {
  author: string;
  text: string;
}
export interface WarTimelineRecurrence {
  every: 'day' | 'week' | 'month' | 'year';
  /** Occurrences including the first; at most 500. */
  count?: number;
  until?: string;
}
export interface WarTimelineEvent {
  id?: string;
  title?: string;
  start?: string | number | Date;
  end?: string | number | Date;
  /** The range runs until now. */
  ongoing?: boolean;
  type?: string;
  group?: string;
  description?: string;
  meta?: Record<string, string | number>;
  /** Window in which an uncertain event may have happened. */
  uncertain?: { from: string; to: string };
  approximate?: boolean;
  recurrence?: WarTimelineRecurrence;
  milestone?: boolean;
  deadline?: boolean;
  /** 0 to 100. */
  progress?: number;
  baseline?: { start: string; end?: string };
  actions?: WarTimelineAction[];
  comments?: WarTimelineComment[];
  /** Short text or emoji shown inside the marker. */
  icon?: string;
  color?: string;
  amount?: number;
  [key: string]: unknown;
}
export interface WarTimelineLink {
  from: string;
  to: string;
  type?: 'finish-start' | 'start-start' | 'finish-finish';
}
/** A validated event with epoch milliseconds. */
export interface WarTimelineItem {
  id: string;
  title: string;
  start: number;
  end: number | undefined;
  source: WarTimelineEvent;
}
export interface WarTimelineIssue {
  index: number;
  id: string;
  message: string;
}
export interface WarTimelineModelOptions {
  dateField?: string;
  titleField?: string;
  now?: number;
  parse?: (value: string) => number;
}

export const DAY = 86_400_000;

/** Text of a primitive field; objects and missing values give ''. */
export const fieldText = (value: unknown): string =>
  typeof value === 'string' || typeof value === 'number' ? String(value) : '';

export function parseDate(value: unknown): number {
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'number') return value;
  if (typeof value !== 'string') return NaN;
  // A bare date is a calendar day, kept at midday UTC so no zone shifts it.
  return Date.parse(
    /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00Z` : value,
  );
}

function step(
  time: number,
  every: WarTimelineRecurrence['every'],
  n: number,
): number {
  const date = new Date(time);
  if (every === 'day') date.setUTCDate(date.getUTCDate() + n);
  else if (every === 'week') date.setUTCDate(date.getUTCDate() + 7 * n);
  else if (every === 'month') date.setUTCMonth(date.getUTCMonth() + n);
  else date.setUTCFullYear(date.getUTCFullYear() + n);
  return date.getTime();
}

export function buildItems(
  events: readonly WarTimelineEvent[],
  options: WarTimelineModelOptions = {},
): { items: WarTimelineItem[]; issues: WarTimelineIssue[] } {
  const { dateField = 'start', titleField = 'title' } = options;
  const read = options.parse
    ? (v: unknown) => (typeof v === 'string' ? options.parse!(v) : parseDate(v))
    : parseDate;
  const items: WarTimelineItem[] = [];
  const issues: WarTimelineIssue[] = [];
  const seen = new Set<string>();
  events.forEach((source, index) => {
    const id = String(source?.id ?? `event-${index + 1}`);
    const report = (message: string) => issues.push({ index, id, message });
    if (!source || typeof source !== 'object')
      return report('not an event object');
    const start = read(source[dateField]);
    if (!Number.isFinite(start)) return report('missing or invalid date');
    if (seen.has(id)) return report('duplicate id');
    seen.add(id);
    const title = fieldText(source[titleField]);
    if (!title) report('missing title');
    let end = source.ongoing
      ? (options.now ?? Date.now())
      : source.end === undefined
        ? undefined
        : read(source.end);
    if (end !== undefined && !(end >= start)) {
      report('end is before start or invalid');
      end = undefined;
    }
    const repeat = source.recurrence;
    const count = repeat
      ? Math.min(500, repeat.count ?? (repeat.until ? 500 : 1))
      : 1;
    const until = repeat?.until ? read(repeat.until) : Infinity;
    for (let i = 0; i < count; i++) {
      const at = repeat ? step(start, repeat.every, i) : start;
      if (at > until) break;
      items.push({
        id: i ? `${id}~${i}` : id,
        title,
        start: at,
        end: end === undefined ? undefined : at + (end - start),
        source,
      });
    }
  });
  return { items, issues };
}

export function sortItems(
  items: WarTimelineItem[],
  by: string,
  collator = new Intl.Collator(),
): WarTimelineItem[] {
  return [...items].sort((a, b) => {
    const first =
      by === 'title'
        ? collator.compare(a.title, b.title)
        : by === 'type'
          ? collator.compare(a.source.type ?? '', b.source.type ?? '')
          : a.start - b.start;
    // Ties: earlier start, then shorter, then title.
    return (
      first ||
      a.start - b.start ||
      (a.end ?? a.start) - (b.end ?? b.start) ||
      collator.compare(a.title, b.title)
    );
  });
}

/** Assigns each item the first lane that is free at its start. */
export function packLanes(
  items: readonly WarTimelineItem[],
  size: (item: WarTimelineItem) => [number, number],
): number[] {
  const ends: number[] = [];
  return items.map((item) => {
    const [from, to] = size(item);
    let lane = ends.findIndex((end) => end <= from);
    if (lane < 0) lane = ends.length;
    ends[lane] = to;
    return lane;
  });
}

/** Ids of items whose ranges overlap another one in the same group. */
export function findConflicts(items: readonly WarTimelineItem[]): Set<string> {
  const found = new Set<string>();
  const ranges = items
    .filter((i) => i.end !== undefined)
    .sort((a, b) => a.start - b.start);
  ranges.forEach((a, i) => {
    for (const b of ranges.slice(i + 1)) {
      if (b.start >= a.end!) break;
      if ((a.source.group ?? '') === (b.source.group ?? ''))
        found.add(a.id).add(b.id);
    }
  });
  return found;
}

/** The chain of linked items with the largest total duration. */
export function criticalPath(
  items: readonly WarTimelineItem[],
  links: readonly WarTimelineLink[],
): string[] {
  const byId = new Map(items.map((i) => [i.id, i]));
  const memo = new Map<string, { length: number; path: string[] }>();
  const visiting = new Set<string>();
  const longest = (id: string): { length: number; path: string[] } => {
    const known = memo.get(id);
    if (known) return known;
    const item = byId.get(id);
    if (!item || visiting.has(id)) return { length: 0, path: [] };
    visiting.add(id);
    let best = { length: 0, path: [] as string[] };
    for (const link of links)
      if (link.from === id) {
        const next = longest(link.to);
        if (next.length > best.length) best = next;
      }
    visiting.delete(id);
    const result = {
      length: best.length + ((item.end ?? item.start) - item.start || DAY),
      path: [id, ...best.path],
    };
    memo.set(id, result);
    return result;
  };
  return items
    .map((i) => longest(i.id))
    .reduce((a, b) => (b.length > a.length ? b : a), {
      length: 0,
      path: [] as string[],
    }).path;
}

const iso = (time: number) => new Date(time).toISOString();

export function toCSV(items: readonly WarTimelineItem[]): string {
  const cell = (value: unknown) => {
    let content = fieldText(value);
    // Keep spreadsheets from running a cell as a formula.
    if (/^[=+\-@]/.test(content)) content = `'${content}`;
    return /[",\n]/.test(content)
      ? `"${content.replace(/"/g, '""')}"`
      : content;
  };
  return [
    'id,title,start,end,type,group',
    ...items.map((i) =>
      [
        i.id,
        i.title,
        iso(i.start),
        i.end === undefined ? '' : iso(i.end),
        i.source.type,
        i.source.group,
      ]
        .map(cell)
        .join(','),
    ),
  ].join('\n');
}

export function toICS(items: readonly WarTimelineItem[]): string {
  const stamp = (time: number) => iso(time).replace(/[-:]|\.\d{3}/g, '');
  const text = (value: string) =>
    value.replace(/[\;,]/g, '\\$&').replace(/\n/g, '\\n');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//WarUI//Timeline//EN',
    ...items.flatMap((i) => [
      'BEGIN:VEVENT',
      `UID:${text(i.id)}`,
      `DTSTART:${stamp(i.start)}`,
      ...(i.end === undefined ? [] : [`DTEND:${stamp(i.end)}`]),
      `SUMMARY:${text(i.title)}`,
      'END:VEVENT',
    ]),
    'END:VCALENDAR',
  ].join('\r\n');
}

function csvRows(text: string): string[][] {
  const rows: string[][] = [[]];
  let value = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (quoted) {
      if (c !== '"') value += c;
      else if (text[i + 1] === '"') value += text[++i];
      else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ',' || c === '\n') {
      rows.at(-1)!.push(value.replace(/\r$/, ''));
      value = '';
      if (c === '\n') rows.push([]);
    } else value += c;
  }
  rows.at(-1)!.push(value.replace(/\r$/, ''));
  return rows.filter((row) => row.some(Boolean));
}

/** Reads iCalendar, JSON or CSV text into events. */
export function parseTimelineFile(text: string): WarTimelineEvent[] {
  const trimmed = text.trim();
  if (trimmed.startsWith('[')) return JSON.parse(trimmed) as WarTimelineEvent[];
  if (trimmed.startsWith('BEGIN:VCALENDAR')) {
    const date = (v: string) =>
      v.replace(
        /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z?))?$/,
        (_, y, m, d, h, min, s, z) =>
          h ? `${y}-${m}-${d}T${h}:${min}:${s}${z}` : `${y}-${m}-${d}`,
      );
    const events: WarTimelineEvent[] = [];
    let current: WarTimelineEvent | undefined;
    // Folded lines continue with a space.
    for (const line of trimmed.replace(/\r?\n[ \t]/g, '').split(/\r?\n/)) {
      const colon = line.indexOf(':');
      const name = line.slice(0, colon).split(';')[0];
      const value = line.slice(colon + 1);
      if (line === 'BEGIN:VEVENT') current = {};
      else if (line === 'END:VEVENT' && current) {
        events.push(current);
        current = undefined;
      } else if (current && name === 'UID') current.id = value;
      else if (current && name === 'SUMMARY')
        current.title = value.replace(/\\([\;,])/g, '$1');
      else if (current && name === 'DTSTART') current.start = date(value);
      else if (current && name === 'DTEND') current.end = date(value);
    }
    return events;
  }
  const [head = [], ...rows] = csvRows(trimmed);
  return rows.map(
    (row) =>
      Object.fromEntries(
        head.map((key, i) => [key, row[i] || undefined]),
      ) as WarTimelineEvent,
  );
}
