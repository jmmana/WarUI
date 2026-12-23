/** Drilling one level down in `war-bar-chart`. */
import { readPath } from './bar-chart-layout.js';
import type { DrillController, DrillSegment } from './bar-chart-drill.js';
import { isOthers, OTHERS } from './bar-chart-drill-others.js';

/** Names the level a drill opens, with its segment or Others range. */
function createLevelName(
  category: string,
  datum: unknown,
  segment?: DrillSegment,
): string {
  if (segment) return `${category} · ${segment.label}`;
  return isOthers(datum)
    ? `${category} (${datum[OTHERS].from}-${datum[OTHERS].to})`
    : category;
}

/** Loads the children of a datum, or returns undefined when cancelled or failed. */
async function loadLevelRows(
  c: DrillController,
  datum: unknown,
  name: string,
  key: unknown,
  segment?: DrillSegment,
): Promise<unknown[] | undefined> {
  const cached = c.childrenOf(datum, segment) ?? c.cache.get(key);
  if (cached) return cached;
  const abort = (c.abort = new AbortController());
  c.loading = name;
  c.host.announce('loading');
  c.host.changed();
  let rows: unknown[];
  try {
    rows = await c.options.loadChildren!(datum, {
      signal: abort.signal,
      ...(segment ? { series: segment.key } : {}),
    });
  } catch (error) {
    if (abort.signal.aborted) return undefined;
    c.loading = undefined;
    c.failed = datum;
    c.host.emit('drill-error', { datum, error });
    c.host.changed();
    return undefined;
  }
  if (abort.signal.aborted) return undefined;
  if (c.options.cache !== false) c.cache.set(key, rows);
  return rows;
}

/** Drills into a datum, loading its children when needed. */
export async function computeDrillDown(
  c: DrillController,
  datum: unknown,
  series?: DrillSegment,
): Promise<boolean> {
  const segment = c.options.target === 'segment' ? series : undefined;
  if (!c.enabled || c.transitioning) return false;
  if (!c.canDrill(datum, segment)) {
    c.host.emit('drill-through', { datum, depth: c.depth });
    return false;
  }
  const category = c.name(datum);
  const name = createLevelName(category, datum, segment);
  const detail = {
    datum,
    category,
    depth: c.depth + 1,
    ...(segment ? { series: segment.key } : {}),
  };
  if (
    !c.host.emit('before-drill-down', detail, { cancelable: true }) ||
    c.loading === name
  )
    return false;
  c.abort?.abort();
  c.failed = undefined;
  const own = readPath(datum, c.options.idKey ?? 'id') ?? datum;
  const key = segment ? `${String(own)}|${segment.key}` : own;
  const rows = await loadLevelRows(c, datum, name, key, segment);
  if (!rows) return false;
  c.loading = undefined;
  if (c.options.preserveState)
    c.saved.set(c.depth, c.host.captureState?.() ?? {});
  c.swap('down', c.transitionMs);
  c.path = [
    ...c.path,
    {
      name,
      datum,
      rows,
      series: segment,
      offset: isOthers(datum) ? datum[OTHERS].offset : undefined,
    },
  ];
  if (c.options.preserveState) c.inherit();
  c.host.announce('drilled', { name, count: rows.length });
  c.host.changed();
  c.host.emit('drill-down', detail);
  return true;
}
