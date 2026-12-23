import { devWarn } from '../../base/dev-warn.js';
import { assignSlots } from './line-chart-colors.js';
import type {
  LineIssue,
  LinePoint,
  LineSeriesOptions,
  Resolved,
  ResolvedSeries,
  ResolveInput,
} from './line-chart-core-types.js';
import { hasField, readField, toNumber } from './line-chart-fields.js';

/** Reads the label text of a category value. */
export const getCategoryText = (v: unknown): string | undefined =>
  typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean'
    ? String(v) || undefined
    : undefined;

/** Gives every series a unique id, reporting repeated ones. */
function createSeriesIds(
  defs: LineSeriesOptions[],
  issues: LineIssue[],
): string[] {
  const ids: string[] = [];
  const seen = new Set<string>();
  defs.forEach((def, i) => {
    let id = def.id ?? def.yField ?? def.key ?? `series-${i + 1}`;
    if (seen.has(id)) {
      issues.push({
        code: 'duplicate-id',
        series: id,
        message: `Duplicate series id "${id}"`,
      });
      id = `${id}#${i + 1}`;
    }
    seen.add(id);
    ids.push(id);
  });
  return ids;
}

/** Parses each distinct row array once into a category per row. */
function createRowParser(issues: LineIssue[]) {
  const parsed = new Map<string, { category: string; datum: unknown }[]>();
  const arrays = new Map<unknown[], number>();
  const state = { parses: 0 };
  const rowsOf = (rows: unknown[], xField: string) => {
    if (!arrays.has(rows)) arrays.set(rows, arrays.size);
    const key = `${arrays.get(rows)}|${xField}`;
    const cached = parsed.get(key);
    if (cached) return cached;
    state.parses++;
    const list: { category: string; datum: unknown }[] = [];
    rows.forEach((datum) => {
      const category = getCategoryText(readField(datum, xField));
      if (category === undefined) {
        issues.push({
          code: 'missing-category',
          message: 'A record has no category and was skipped',
        });
        return;
      }
      list.push({ category, datum });
    });
    parsed.set(key, list);
    return list;
  };
  return { rowsOf, state };
}

/** The axis a series asks for; an unknown one is the first. */
function getSeriesAxis(axis: string | undefined): 'y' | 'y2' {
  if (axis === 'y2') return 'y2';
  if (axis !== undefined && axis !== 'y')
    devWarn('war-line-chart', `unknown series axis "${axis}"; "y" is used.`);
  return 'y';
}

/** Categories: union in order of first appearance, then the requested order. */
function getOrderedCategories(
  lists: { category: string }[][],
  order: ResolveInput['categoryOrder'],
): string[] {
  const found: string[] = [];
  const known = new Set<string>();
  for (const list of lists)
    for (const { category } of list) {
      if (known.has(category)) continue;
      known.add(category);
      found.push(category);
    }
  if (Array.isArray(order)) return [...new Set(order.map(String))];
  if (order !== 'asc' && order !== 'desc') return found;
  const collator = new Intl.Collator(undefined, { numeric: true });
  return [...found].sort(
    (a, b) => collator.compare(a, b) * (order === 'desc' ? -1 : 1),
  );
}

/** One point per category for a series; absent categories become missing points. */
function createPoints(
  list: { category: string; datum: unknown }[],
  categories: string[],
  yField: string,
  missing: ResolvedSeries['missing'],
  seriesId: string | undefined,
  issues: LineIssue[],
): (LinePoint | undefined)[] {
  const at = new Map(categories.map((c, i) => [c, i]));
  const points: (LinePoint | undefined)[] = Array.from<LinePoint | undefined>({
    length: categories.length,
  });
  const dup = new Set<string>();
  for (const { category, datum } of list) {
    const index = at.get(category)!;
    if (points[index] && !dup.has(category)) {
      dup.add(category);
      issues.push({
        code: 'duplicate-category',
        series: seriesId,
        message: `Category "${category}" appears more than once and was merged`,
      });
    }
    const raw = toNumber(readField(datum, yField));
    points[index] = {
      category,
      index,
      datum,
      raw,
      value: raw === null && missing === 'zero' ? 0 : raw,
    };
  }
  // A category absent from this series is a missing point as well.
  categories.forEach((category, index) => {
    if (!points[index])
      points[index] = {
        category,
        index,
        datum: undefined,
        raw: null,
        value: missing === 'zero' ? 0 : null,
      };
  });
  return points;
}

/** Marker options of one series: its own over the chart's, with the shape cycle. */
function resolveMarkers(
  def: LineSeriesOptions,
  input: ResolveInput,
  i: number,
): ResolvedSeries['markers'] {
  return {
    visible:
      (def.markers?.visible ?? input.markers.visible) &&
      def.markers?.mode !== 'never',
    size: def.markers?.size ?? input.markers.size,
    ...input.markerOptions,
    ...def.markers,
    shape:
      def.markers?.shape ??
      input.markerOptions?.cycle?.[i % input.markerOptions.cycle.length] ??
      input.markerOptions?.shape ??
      'circle',
    mode: def.markers?.mode ?? 'always',
    fill: def.markers?.fill ?? input.markerOptions?.fill,
    stroke: def.markers?.stroke ?? input.markerOptions?.stroke,
  };
}

/** Stack options from the `stack` shorthand (flag, group name or object). */
function resolveStack(def: LineSeriesOptions): ResolvedSeries['stack'] {
  if (def.stack === undefined || def.stack === false) return undefined;
  if (def.stack === true) return { id: 'stack' };
  return typeof def.stack === 'string'
    ? { id: def.stack }
    : { id: 'stack', ...def.stack };
}

/** One resolved series from its options and points. */
function createSeries(
  def: LineSeriesOptions,
  input: ResolveInput,
  i: number,
  id: string,
  slot: number | null | undefined,
  missing: ResolvedSeries['missing'],
  points: (LinePoint | undefined)[],
): ResolvedSeries {
  return {
    id,
    name:
      def.name ??
      def.label ??
      (input.series.length ? input.seriesName(i + 1) : input.valueKey),
    visible: def.visible !== false && !input.hidden?.has(id),
    def: def as ResolvedSeries['def'],
    curve: def.curve ?? input.curve,
    missing,
    markers: resolveMarkers(def, input, i),
    stroke: def.stroke ?? {},
    tension: def.tension ?? 0,
    clamp: def.clamp === true,
    extendFirstStep: def.extendFirstStep,
    extendLastStep: def.extendLastStep,
    zIndex: def.zIndex ?? 0,
    group: def.group,
    axis: getSeriesAxis(def.axis),
    stack: resolveStack(def),
    area: def.area === true ? {} : def.area || undefined,
    // `type` and `intervals` ask for the fill code, which reads their bands.
    bands: [
      def.band ?? def.intervals ?? (def.type === 'range' ? {} : []),
    ].flat(),
    noLine: def.noLine === true,
    decimate: def.decimate,
    simplify: def.simplify ? (def.simplifyTolerance ?? 0.5) : undefined,
    unit: def.unit,
    precision: def.precision,
    format: def.format,
    explicitColor: def.color,
    slot: slot ?? -1,
    color: def.color ?? `var(--war-linechart-series-${(slot ?? 0) + 1})`,
    points,
  };
}

/** The parsed rows of each series, reporting a missing value field. */
function getSeriesRows(
  defs: LineSeriesOptions[],
  input: ResolveInput,
  issues: LineIssue[],
  rowsOf: (
    rows: unknown[],
    xField: string,
  ) => { category: string; datum: unknown }[],
) {
  return defs.map((def) => {
    const yField = def.yField ?? def.key ?? input.valueKey;
    const rows = def.data ?? input.data;
    const isRange = def.type === 'range';
    if (rows.length && !isRange && !hasField(rows, yField))
      issues.push({
        code: 'missing-field',
        series: def.id ?? yField,
        message: `No record has the field "${yField}"`,
      });
    return {
      def,
      yField,
      list: rowsOf(
        rows,
        // Own records of a range series are `{x, low, high}`.
        def.xField ?? (isRange && def.data ? 'x' : input.categoryKey),
      ),
    };
  });
}

/** Resolves the data, series options, palette and categories into drawable series. */
export function resolveSeries(input: ResolveInput): Resolved {
  const issues: LineIssue[] = [];
  const defs: LineSeriesOptions[] = input.series.length
    ? input.series
    : [{ yField: input.valueKey }];
  const ids = createSeriesIds(defs, issues);
  const slots = assignSlots(
    ids,
    defs.map((d) => d.color),
    input.palette,
    input.colorAssignment,
  );
  const parser = createRowParser(issues);
  const perSeries = getSeriesRows(defs, input, issues, parser.rowsOf);
  const categories = getOrderedCategories(
    perSeries.map((entry) => entry.list),
    input.categoryOrder,
  );
  if (input.isReversed) categories.reverse();
  const series = perSeries.map(({ def, yField, list }, i): ResolvedSeries => {
    const missing = def.missing ?? input.missing;
    const points = createPoints(
      list,
      categories,
      yField,
      missing,
      ids[i],
      issues,
    );
    return createSeries(def, input, i, ids[i]!, slots[i], missing, points);
  });
  return { categories, series, issues, parses: parser.state.parses };
}
