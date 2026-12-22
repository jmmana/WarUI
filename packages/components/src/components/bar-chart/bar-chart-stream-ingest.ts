import type {
  WarBarChartBufferInfo,
  WarBarChartRecord,
  WarBarChartSnapshot,
} from './bar-chart-stream-types.js';
import { ingest, liveMax, trim } from './bar-chart-stream-rules.js';
import type { StreamController } from './bar-chart-stream.js';

/** Gets the records. */
export function getRecords(
  c: StreamController,
  list: WarBarChartRecord[],
): void {
  const added = ingest(c.rows(), list, c.options, c.key, c.host.numericFields);
  for (const record of added.late)
    c.host.emit('late-record-dropped', { record });
  const { kept, removed } = trim(added.rows, c.options);
  c.latest = kept;
  c.updates += 1;
  c.host.emit('data-change', { reason: 'append', count: kept.length });
  c.host.emit('data-appended', {
    records: list.filter((r) => !added.late.includes(r)),
  });
  if (removed.length) {
    c.host.emit('data-shifted', { removed });
    const field = c.options.window?.timeField;
    if (field)
      c.host.emit('window-changed', {
        start: kept[0]?.[field],
        end: kept.at(-1)?.[field],
      });
  }
  c.say('append');
}

/** Sets or increments values of existing bars, found by key. */
export function updateValues(
  c: StreamController,
  changes: WarBarChartRecord[],
  mode: 'set' | 'increment' = 'set',
): number {
  c.touch();
  let count = 0;
  c.latest = c.rows().map((row) => {
    const change = changes.find((entry) => entry[c.key] === row[c.key]);
    if (!change) return row;
    count += 1;
    const next = { ...row };
    for (const [name, value] of Object.entries(change))
      if (name !== c.key)
        next[name] =
          mode === 'increment'
            ? Number(next[name] ?? 0) + Number(value)
            : value;
    return next;
  });
  c.updates += 1;
  c.host.emit('values-updated', { count, mode });
  if (!c.paused) c.schedule();
  return count;
}

/** Applies the records. */
export function applyRecords(
  c: StreamController,
  list: WarBarChartRecord[],
): void {
  const { policy = 'queue', maxSize = 1000 } = c.options.pauseBuffer ?? {};
  if (policy === 'drop') c.dropped += list.length;
  else if (policy === 'latest') {
    c.dropped += c.queue.flat().length;
    c.queue = [list];
  } else {
    c.queue.push(list);
    let size = c.queue.flat().length;
    while (size > maxSize) {
      const lost = c.queue.shift()!.length;
      size -= lost;
      c.dropped += lost;
      c.host.emit('buffer-overflow', { dropped: c.dropped, maxSize });
    }
  }
}

/** Gets the buffer info. */
export function getBufferInfo(c: StreamController): WarBarChartBufferInfo {
  return {
    size: c.queue.flat().length,
    maxSize: c.options.pauseBuffer?.maxSize ?? 1000,
    dropped: c.dropped,
    paused: c.paused,
  };
}

/** Creates the snapshot. */
export function createSnapshot(
  c: StreamController,
  source: 'rendered' | 'latest' = 'rendered',
): WarBarChartSnapshot {
  const rows = structuredClone(
    source === 'latest' ? c.rows() : (c.host.data as WarBarChartRecord[]),
  );
  const field = c.options.window?.timeField;
  const snapshot = Object.freeze({
    data: Object.freeze(rows),
    order: Object.freeze(rows.map((r) => String(r[c.key]))),
    start: field ? rows[0]?.[field] : undefined,
    end: field ? rows.at(-1)?.[field] : undefined,
    takenAt: Date.now(),
  });
  c.host.emit('snapshot-taken', snapshot);
  return snapshot;
}

/** Value axis maximum under a domain mode, or undefined to fit. */
export function computeDomainMax(
  c: StreamController,
  peak: number,
): number | undefined {
  const domain = c.host.liveOptions?.domain;
  if (!domain?.mode) return undefined;
  let next = liveMax(domain.mode, c.maximum, peak, domain.headroom ?? 0.1);
  if (c.maximum !== undefined && next < c.maximum) {
    c.shrinkSince ||= Date.now();
    if (Date.now() - c.shrinkSince < (domain.shrinkDelayMs ?? 0))
      next = c.maximum;
  } else c.shrinkSince = 0;
  c.maximum = next;
  return next;
}
