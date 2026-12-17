import { assignSlots } from './line-chart-colors.js';
import {
  type LineIssue,
  type LinePoint,
  type LineSeriesOptions,
  type Resolved,
  type ResolvedSeries,
  type ResolveInput,
} from './line-chart-core-types.js';
import { hasField, readField, toNumber } from './line-chart-fields.js';

/** Reads the label text of a category value. */
export const getCategoryText = (v: unknown): string | undefined =>
  typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean'
    ? String(v) || undefined
    : undefined;

/** Resolves the data, series options, palette and categories into drawable series. */
export function resolveSeries(input: ResolveInput): Resolved {
  const issues: LineIssue[] = [];
  const defs: LineSeriesOptions[] = input.series.length
    ? input.series
    : [{ yField: input.valueKey }];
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
  const slots = assignSlots(
    ids,
    defs.map((d) => d.color),
    input.palette,
    input.colorAssignment,
  );

  // Parse each distinct row array once: category per row.
  const parsed = new Map<string, { category: string; datum: unknown }[]>();
  const arrays = new Map<unknown[], number>();
  let parses = 0;
  const rowsOf = (rows: unknown[], xField: string) => {
    if (!arrays.has(rows)) arrays.set(rows, arrays.size);
    const key = `${arrays.get(rows)}|${xField}`;
    const cached = parsed.get(key);
    if (cached) return cached;
    parses++;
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

  const perSeries = defs.map((def) => {
    const yField = def.yField ?? def.key ?? input.valueKey;
    const xField = def.xField ?? input.categoryKey;
    const rows = def.data ?? input.data;
    if (rows.length && !hasField(rows, yField))
      issues.push({
        code: 'missing-field',
        series: def.id ?? yField,
        message: `No record has the field "${yField}"`,
      });
    return { def, yField, list: rowsOf(rows, xField) };
  });

  // Categories: union in order of first appearance, then the requested order.
  const found: string[] = [];
  const known = new Set<string>();
  for (const { list } of perSeries)
    for (const { category } of list) {
      if (known.has(category)) continue;
      known.add(category);
      found.push(category);
    }
  let categories = found;
  const order = input.categoryOrder;
  if (Array.isArray(order)) categories = [...new Set(order.map(String))];
  else if (order === 'asc' || order === 'desc') {
    const collator = new Intl.Collator(undefined, { numeric: true });
    categories = [...found].sort(
      (a, b) => collator.compare(a, b) * (order === 'desc' ? -1 : 1),
    );
  }
  const at = new Map(categories.map((c, i) => [c, i]));

  const series = perSeries.map(({ def, yField, list }, i): ResolvedSeries => {
    const missing = def.missing ?? input.missing;
    const points: (LinePoint | undefined)[] = Array.from<LinePoint | undefined>(
      { length: categories.length },
    );
    const dup = new Set<string>();
    for (const { category, datum } of list) {
      const index = at.get(category)!;
      if (points[index]) {
        if (!dup.has(category)) {
          dup.add(category);
          issues.push({
            code: 'duplicate-category',
            series: ids[i],
            message: `Category "${category}" appears more than once and was merged`,
          });
        }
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
    const slot = slots[i];
    const id = ids[i]!;
    return {
      id,
      name:
        def.name ??
        def.label ??
        (input.series.length ? input.seriesName(i + 1) : input.valueKey),
      visible: def.visible !== false && !input.hidden?.has(id),
      curve: def.curve ?? input.curve,
      missing,
      markers: {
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
      },
      stroke: def.stroke ?? {},
      tension: def.tension ?? 0,
      clamp: def.clamp === true,
      zIndex: def.zIndex ?? 0,
      group: def.group,
      axis: def.axis ?? 'y',
      stack:
        def.stack === undefined || def.stack === false
          ? undefined
          : def.stack === true
            ? { id: 'stack' }
            : typeof def.stack === 'string'
              ? { id: def.stack }
              : { id: 'stack', ...def.stack },
      area: def.area === true ? {} : def.area || undefined,
      bands: def.band ? (Array.isArray(def.band) ? def.band : [def.band]) : [],
      noLine: def.noLine === true,
      decimate: def.decimate,
      unit: def.unit,
      precision: def.precision,
      format: def.format,
      explicitColor: def.color,
      slot: slot ?? -1,
      color: def.color ?? `var(--war-linechart-series-${(slot ?? 0) + 1})`,
      points,
    };
  });
  return { categories, series, issues, parses };
}
