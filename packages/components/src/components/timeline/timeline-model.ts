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

export function step(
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
