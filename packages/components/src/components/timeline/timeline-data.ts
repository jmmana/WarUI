import { buildItems, parseDate, parseTimelineFile, sortItems, toCSV, toICS, type WarTimelineEvent, type WarTimelineIssue, type WarTimelineItem } from './timeline-core.js';
import type { TimelineHost } from './timeline-host.js';
import type { WarTimeline } from './war-timeline.js';

/** Computes issues for WarTimeline. */
export function issues(host: TimelineHost): readonly WarTimelineIssue[] {
  return host.issues_;
}

/** Computes items for WarTimeline. */
export function items(host: TimelineHost): readonly WarTimelineItem[] {
  return host.visible();
}

/** Computes eventLog for WarTimeline. */
export function eventLog(host: TimelineHost): readonly { type: string; detail: unknown }[] {
  return host.log_;
}

/** Executes destroy for WarTimeline. */
export function destroy(host: TimelineHost): void {
  host.remove();
}

/** Computes time for WarTimeline. */
export function time(host: TimelineHost): number {
  return host.clock
    ? host.clock().getTime()
    : host.now !== undefined
      ? parseDate(host.now)
      : Date.now();
}

/** Computes list for WarTimeline. */
export function list(host: TimelineHost): WarTimelineEvent[] {
  let events = host.events ?? [];
  if (host.adapter)
    events = (events as unknown[]).map((row) => host.adapter!.toModel(row));
  if (host.cache.size)
    events = events.concat([...host.cache.values()].flat());
  return events;
}

/** Executes rebuild for WarTimeline. */
export function rebuild(host: TimelineHost): void {
  try {
    const parse =
      host.dateFormat === 'dmy'
        ? (v: string) => parseDate(v.split(/[/.-]/).reverse().join('-'))
        : undefined;
    const { items, issues } = buildItems(host.list, {
      dateField: host.dateField,
      titleField: host.titleField,
      now: host.time,
      parse,
    });
    host.items_ = items;
    host.issues_ = issues;
    host.failure = '';
  } catch (error) {
    host.items_ = [];
    host.issues_ = [];
    host.failure = String((error as Error).message ?? error);
    host.emit('error', { message: host.failure });
  }
}

/** Executes visible for WarTimeline. */
export function visible(host: TimelineHost): WarTimelineItem[] {
  const query = host.search.trim().toLocaleLowerCase(host.resolvedLocale);
  let items = host.items_.filter((item) => {
    if (host.types && !host.types.includes(item.source.type ?? ''))
      return false;
    if (host.filter && !host.filter(item.source)) return false;
    return (
      !query ||
      `${item.title} ${item.source.description ?? ''}`
        .toLocaleLowerCase(host.resolvedLocale)
        .includes(query)
    );
  });
  items = sortItems(
    items,
    host.sortBy,
    new Intl.Collator(host.resolvedLocale, {
      numeric: true,
      sensitivity: 'base',
    }),
  );
  if (host.reverse || host.pattern === 'feed') items.reverse();
  if (host.maxItems > 0 && items.length > host.maxItems) {
    const every = items.length / host.maxItems;
    items =
      host.sampling === 'even'
        ? Array.from(
            { length: host.maxItems },
            (_, i) => items[Math.floor(i * every)]!,
          )
        : items.slice(0, host.maxItems);
  }
  return items;
}

/** Executes indexOf for WarTimeline. */
export function indexOf(host: TimelineHost, id: string): number {
  const base = id.split('~')[0];
  return (host.events ?? []).findIndex(
    (e, i) => String(e.id ?? `event-${i + 1}`) === base,
  );
}

/** Executes retry for WarTimeline. */
export function retry(host: TimelineHost): void {
  host.error = '';
  host.rebuild();
  host.record('retry', null);
  host.requestUpdate();
}

/** Executes importFile for WarTimeline. */
export function importFile(host: TimelineHost, text: string): number {
  const events = parseTimelineFile(text);
  host.commit([...(host.events ?? []), ...events], 'add', '');
  return events.length;
}

/** Executes exportData for WarTimeline. */
export function exportData(host: TimelineHost, format: 'csv' | 'ics' | 'json' = 'csv'): string {
  const items = host.visible();
  if (format === 'ics') return toICS(items);
  if (format === 'json')
    return JSON.stringify(
      items.map((i) =>
        host.adapter?.fromModel ? host.adapter.fromModel(i.source) : i.source,
      ),
    );
  return toCSV(items);
}

/** Executes exportImage for WarTimeline. */
export function exportImage(host: TimelineHost, width = 640): string {
  const items = host.visible();
  const [from, to] = host.extent(items);
  const escape = (v: string) =>
    v.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const x = (t: number) => 10 + ((t - from) / (to - from)) * (width - 220);
  const rows = items.map((item, i) => {
    const y = 12 + i * 22;
    const w = Math.max(4, x(item.end ?? item.start) - x(item.start));
    return `<rect x="${x(item.start)}" y="${y}" width="${w}" height="12" rx="3"/><text x="${x(item.start) + w + 6}" y="${y + 10}">${escape(item.title)} (${escape(host.formatDate(item.start))})</text>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${items.length * 22 + 20}" font-size="11" font-family="sans-serif">${rows.join('')}</svg>`;
}

/** Executes loadMore for WarTimeline. */
export async function loadMore(host: TimelineHost): Promise<number> {
  if (!host.loadWindow || host.loading) return 0;
  const [, to] = host.extent(host.items_);
  const key = String(to);
  if (host.cache.has(key) || host.lastWindow === key) return 0;
  host.lastWindow = key;
  host.loading = true;
  try {
    const events = await host.loadWindow({
      after: new Date(to).toISOString(),
    });
    host.cache.set(key, events);
    host.rebuild();
    host.record('load-window', { count: events.length });
    return events.length;
  } catch (error) {
    host.error = String((error as Error).message ?? error);
    host.lastWindow = '';
    return 0;
  } finally {
    host.loading = false;
  }
}

/** Executes remind for WarTimeline. */
export function remind(host: TimelineHost): void {
  const now = host.time;
  for (const reminder of host.reminders ?? []) {
    const item = host.items_.find((i) => i.id === reminder.id);
    if (!item || host.fired.has(reminder.id)) continue;
    if (now >= item.start - (reminder.before ?? 0) * 60_000) {
      host.fired.add(reminder.id);
      host.record('reminder', { id: item.id, title: item.title });
      host.announce(`${item.title}: ${host.when(item)}`);
    }
  }
}
