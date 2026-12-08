/** Pure operations on a stream of records. */
import type {
  WarBarChartRace,
  WarBarChartRecord,
  WarBarChartStreaming,
} from './bar-chart-stream-types.js';

const time = (value: unknown): number =>
  typeof value === 'number' ? value : Date.parse(String(value));

/** Adds records, honouring duplicates, ordering and lateness. */
export function ingest(
  rows: readonly WarBarChartRecord[],
  incoming: readonly WarBarChartRecord[],
  options: WarBarChartStreaming,
  keyField: string,
  numeric: string[],
) {
  const next = [...rows];
  const late: WarBarChartRecord[] = [];
  const field = options.window?.timeField;
  let newest = field ? Math.max(0, ...next.map((r) => time(r[field]))) : 0;
  for (const record of incoming) {
    if (field) {
      const at = time(record[field]);
      if (newest - at > (options.maxLatenessMs ?? Infinity)) {
        late.push(record);
        continue;
      }
      newest = Math.max(newest, at);
    }
    const found = options.duplicatePolicy
      ? next.findIndex((r) => r[keyField] === record[keyField])
      : -1;
    if (found < 0) next.push(record);
    else if (options.duplicatePolicy === 'replace') next[found] = record;
    else if (options.duplicatePolicy === 'sum') {
      const sum = { ...next[found]! };
      for (const name of numeric)
        sum[name] = Number(sum[name] ?? 0) + Number(record[name] ?? 0);
      next[found] = sum;
    }
  }
  if (options.ordering === 'timestamp' && field)
    next.sort((a, b) => time(a[field]) - time(b[field]));
  return { rows: next, late };
}

/** Splits records into the ones inside the window and the ones that left. */
export function trim(
  rows: readonly WarBarChartRecord[],
  options: WarBarChartStreaming,
  now = Date.now(),
) {
  let kept = [...rows];
  const { window: span, maxPoints } = options;
  if (span) {
    const end =
      span.anchor === 'now'
        ? now
        : Math.max(...kept.map((r) => time(r[span.timeField])));
    kept = kept.filter((r) => end - time(r[span.timeField]) <= span.duration);
  }
  if (maxPoints && kept.length > maxPoints) {
    if (options.dropPolicy === 'smallest') {
      const size = (r: WarBarChartRecord) =>
        Object.values(r).reduce<number>(
          (sum, v) => sum + (typeof v === 'number' ? v : 0),
          0,
        );
      const keep = new Set(
        [...kept].sort((a, b) => size(b) - size(a)).slice(0, maxPoints),
      );
      kept = kept.filter((r) => keep.has(r));
    } else kept = kept.slice(-maxPoints);
  }
  return { kept, removed: rows.filter((r) => !kept.includes(r)) };
}

/** Records in race order, cut to the top N. */
export function standings(
  rows: readonly WarBarChartRecord[],
  race: WarBarChartRace,
  keyField: string,
  numeric: string[],
): WarBarChartRecord[] {
  const by = race.sortBy ?? 'total';
  const score = (row: WarBarChartRecord) =>
    by === 'total'
      ? numeric.reduce((sum, name) => sum + Number(row[name] ?? 0), 0)
      : Number(row[by] ?? 0);
  const sign = race.sortOrder === 'asc' ? 1 : -1;
  const sorted = [...rows].sort(
    (a, b) =>
      sign * (score(a) - score(b)) ||
      (race.tieBreak === 'arrival'
        ? 0
        : String(a[keyField]).localeCompare(String(b[keyField]))),
  );
  if (!race.topN || sorted.length <= race.topN) return sorted;
  const top = sorted.slice(0, race.topN);
  if (!race.showOthersBar) return top;
  const others: WarBarChartRecord = {
    [keyField]:
      typeof race.showOthersBar === 'string' ? race.showOthersBar : 'Others',
  };
  for (const name of numeric)
    others[name] = sorted
      .slice(race.topN)
      .reduce((sum, row) => sum + Number(row[name] ?? 0), 0);
  return [...top, others];
}

/** Numeric fields part of the way from one snapshot to the next. */
export function between(
  from: readonly WarBarChartRecord[],
  to: readonly WarBarChartRecord[],
  share: number,
  keyField: string,
  numeric: string[],
): WarBarChartRecord[] {
  return to.map((row) => {
    const before = from.find((r) => r[keyField] === row[keyField]);
    const mixed = { ...row };
    for (const name of numeric) {
      const start = Number(before?.[name] ?? 0);
      mixed[name] =
        Math.round((start + (Number(row[name] ?? 0) - start) * share) * 100) /
        100;
    }
    return mixed;
  });
}

/** Upper end of the value axis for a domain mode. */
export function liveMax(
  mode: 'fixed' | 'grow' | 'window' | 'smoothed',
  previous: number | undefined,
  peak: number,
  headroom: number,
): number {
  const wanted = peak * (1 + headroom);
  if (previous === undefined) return wanted;
  if (mode === 'fixed') return previous;
  if (mode === 'grow') return Math.max(previous, wanted);
  if (mode === 'smoothed')
    return wanted > previous ? wanted : previous + (wanted - previous) * 0.25;
  return wanted;
}
