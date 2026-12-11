/** Pure data, scale, path and palette helpers of `war-line-chart`. No DOM, no other chart. */

export type LineMissing = 'gap' | 'connect' | 'zero';
export type LineCurve = 'linear' | 'monotoneX';
export type LinePaletteName = 'default' | 'cool' | 'mono';
export type LineColorAssignment = 'byIndex' | 'byId';

export interface LineSeriesOptions {
  id?: string;
  name?: string;
  /** Bar-chart compatible alias of `yField`. */
  key?: string;
  /** Bar-chart compatible alias of `name`. */
  label?: string;
  yField?: string;
  xField?: string;
  /** Own records; the chart-level data when absent. */
  data?: unknown[];
  color?: string;
  curve?: LineCurve;
  missing?: LineMissing;
  visible?: boolean;
  markers?: { visible?: boolean; size?: number };
}

export interface LinePoint {
  category: string;
  index: number;
  datum: unknown;
  /** Value after the `missing` policy; null when missing. */
  value: number | null;
  /** The value found in the record, before the `zero` policy. */
  raw: number | null;
}

export interface ResolvedSeries {
  id: string;
  name: string;
  visible: boolean;
  curve: LineCurve;
  missing: LineMissing;
  markers: { visible: boolean; size: number };
  explicitColor?: string;
  slot: number;
  color: string;
  points: (LinePoint | undefined)[];
}

export interface LineIssue {
  code:
    | 'duplicate-id'
    | 'missing-field'
    | 'missing-category'
    | 'duplicate-category'
    | 'duplicate-x'
    | 'non-finite'
    | 'unparseable'
    | 'bad-time'
    | 'unsorted-x'
    | 'schema-required'
    | 'schema-null'
    | 'schema-type'
    | 'schema-range';
  message: string;
  series?: string;
}

/** Reads a field by name or dotted path; own properties only. */
export function readField(datum: unknown, path: string): unknown {
  if (datum === null || typeof datum !== 'object') return undefined;
  if (Object.prototype.hasOwnProperty.call(datum, path))
    return (datum as Record<string, unknown>)[path];
  let node: unknown = datum;
  for (const part of path.split('.')) {
    if (node === null || typeof node !== 'object') return undefined;
    if (!Object.prototype.hasOwnProperty.call(node, part)) return undefined;
    node = (node as Record<string, unknown>)[part];
  }
  return node;
}

/** A number, or null for null, undefined, NaN, Infinity and non-numeric text. */
export function toNumber(raw: unknown): number | null {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null;
  if (typeof raw === 'string' && raw.trim() !== '') {
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

/** Whether any record has an own property with this name (or path). */
export const hasField = (rows: readonly unknown[], path: string): boolean =>
  rows.some((row) => readField(row, path) !== undefined);

// ---- palettes ---------------------------------------------------------------

const token = (name: string): string => `var(--war-color-${name})`;
const blend = (a: string, share: number, b: string): string =>
  `color-mix(in srgb, ${token(a)} ${share}%, ${token(b)})`;

/** Series colors, all from theme tokens, so they follow the light, dark and brand themes. */
export const LINE_PALETTES: Record<LinePaletteName, string[]> = {
  default: [
    token('primary'),
    token('danger'),
    token('success'),
    token('warning'),
    token('info'),
    blend('danger', 50, 'primary'),
    token('secondary'),
    blend('warning', 50, 'success'),
  ],
  cool: [
    token('primary'),
    token('info'),
    token('success'),
    token('secondary'),
    blend('primary', 50, 'success'),
    blend('info', 50, 'secondary'),
    blend('success', 50, 'info'),
    blend('primary', 50, 'secondary'),
  ],
  mono: [100, 85, 70, 55, 40, 25, 10, 0].map((share) =>
    blend('primary', share, 'on-surface'),
  ),
};

const hash = (text: string): number => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

/**
 * Palette slot of each series (null when it has an explicit color). Slots held by an
 * explicit color are skipped; with `byId` a slot depends on the id only.
 */
export function assignSlots(
  ids: readonly string[],
  explicit: readonly (string | undefined)[],
  palette: LinePaletteName,
  assignment: LineColorAssignment,
): (number | null)[] {
  const colors = LINE_PALETTES[palette] ?? LINE_PALETTES.default;
  const size = colors.length;
  const norm = (c: string) => c.replace(/\s+/g, '').toLowerCase();
  const claimed = new Set<number>();
  for (const c of explicit) {
    if (!c) continue;
    colors.forEach((entry, i) => {
      if (norm(entry) === norm(c)) claimed.add(i);
    });
  }
  const free = [...Array(size).keys()].filter((i) => !claimed.has(i));
  const pool = free.length ? free : [...Array(size).keys()];
  let next = 0;
  return ids.map((id, i) => {
    if (explicit[i]) return null;
    if (assignment === 'byId') return pool[hash(id) % pool.length]!;
    return pool[next++ % pool.length]!;
  });
}

// ---- series -----------------------------------------------------------------

export interface ResolveInput {
  data: unknown[];
  series: LineSeriesOptions[];
  categoryKey: string;
  valueKey: string;
  missing: LineMissing;
  curve: LineCurve;
  markers: { visible: boolean; size: number };
  palette: LinePaletteName;
  colorAssignment: LineColorAssignment;
  categoryOrder: 'data' | 'asc' | 'desc' | readonly string[];
  /** Fallback series name: (n) => `Series n`. */
  seriesName: (n: number) => string;
  hidden?: ReadonlySet<string>;
}

export interface Resolved {
  categories: string[];
  series: ResolvedSeries[];
  issues: LineIssue[];
  /** Number of times each distinct data array was parsed (shared data parses once). */
  parses: number;
}

const categoryText = (v: unknown): string | undefined =>
  typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean'
    ? String(v) || undefined
    : undefined;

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
      const category = categoryText(readField(datum, xField));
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
        visible: def.markers?.visible ?? input.markers.visible,
        size: def.markers?.size ?? input.markers.size,
      },
      explicitColor: def.color,
      slot: slot ?? -1,
      color: def.color ?? `var(--war-linechart-series-${(slot ?? 0) + 1})`,
      points,
    };
  });
  return { categories, series, issues, parses };
}

// ---- scales -----------------------------------------------------------------

/** Rounds a raw step to 1, 2 or 5 times a power of ten. */
export function niceStep(raw: number): number {
  const exp = Math.floor(Math.log10(raw));
  const base = 10 ** exp;
  const f = raw / base;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * base;
}

export interface Domain {
  min: number;
  max: number;
  step: number;
  ticks: number[];
}

export interface DomainOptions {
  min?: number;
  max?: number;
  includeZero?: boolean;
  tickCount?: number;
}

/** Automatic linear domain; every finite value fits, equal values still give a non-zero width. */
export function niceDomain(
  values: readonly number[],
  options: DomainOptions = {},
): Domain {
  const finite = values.filter((v) => Number.isFinite(v));
  let lo = finite.length ? Math.min(...finite) : 0;
  let hi = finite.length ? Math.max(...finite) : 1;
  if (options.includeZero) {
    lo = Math.min(lo, 0);
    hi = Math.max(hi, 0);
  }
  const fixedLo = options.min !== undefined && Number.isFinite(options.min);
  const fixedHi = options.max !== undefined && Number.isFinite(options.max);
  if (fixedLo) lo = options.min!;
  if (fixedHi) hi = options.max!;
  if (hi <= lo) {
    const pad = lo === 0 ? 1 : Math.abs(lo) * 0.1;
    if (!fixedLo) lo -= pad;
    if (!fixedHi) hi += pad;
    if (hi <= lo) hi = lo + 1;
  }
  const count = Math.max(2, options.tickCount ?? 5);
  const step = niceStep((hi - lo) / count);
  const min = fixedLo ? lo : Math.floor(lo / step + 1e-9) * step;
  const max = fixedHi ? hi : Math.ceil(hi / step - 1e-9) * step;
  const ticks: number[] = [];
  const first = Math.ceil(min / step - 1e-9);
  for (let k = first; k * step <= max + step * 1e-9; k++)
    ticks.push(Number((k * step).toPrecision(12)));
  return { min, max, step, ticks };
}

// ---- paths ------------------------------------------------------------------

export interface XY {
  x: number;
  y: number;
}

const f = (n: number): string => String(Math.round(n * 100) / 100);

/** Splits points into runs; `connect` bridges missing points, otherwise they break the line. */
export function runs(points: readonly (XY | null)[], connect: boolean): XY[][] {
  const out: XY[][] = [];
  let run: XY[] = [];
  for (const p of points) {
    if (p) run.push(p);
    else if (!connect && run.length) {
      out.push(run);
      run = [];
    }
  }
  if (run.length) out.push(run);
  return out;
}

export function linearPath(run: readonly XY[]): string {
  return run.map((p, i) => `${i ? 'L' : 'M'}${f(p.x)} ${f(p.y)}`).join('');
}

/** Monotone cubic (Fritsch-Carlson) in x: never overshoots between adjacent points. */
export function monotonePath(run: readonly XY[]): string {
  const n = run.length;
  if (n < 3) return linearPath(run);
  const dx: number[] = [];
  const slope: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx.push(run[i + 1]!.x - run[i]!.x);
    slope.push(dx[i]! === 0 ? 0 : (run[i + 1]!.y - run[i]!.y) / dx[i]!);
  }
  const m: number[] = [slope[0]!];
  for (let i = 1; i < n - 1; i++) {
    const a = slope[i - 1]!;
    const b = slope[i]!;
    m.push(a * b <= 0 ? 0 : (2 * a * b) / (a + b));
  }
  m.push(slope[n - 2]!);
  for (let i = 0; i < n - 1; i++) {
    if (slope[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
      continue;
    }
    const a = m[i]! / slope[i]!;
    const b = m[i + 1]! / slope[i]!;
    const h = Math.hypot(a, b);
    if (h > 3) {
      const t = 3 / h;
      m[i] = t * a * slope[i]!;
      m[i + 1] = t * b * slope[i]!;
    }
  }
  let d = `M${f(run[0]!.x)} ${f(run[0]!.y)}`;
  for (let i = 0; i < n - 1; i++) {
    const p = run[i]!;
    const q = run[i + 1]!;
    const w = dx[i]! / 3;
    d += `C${f(p.x + w)} ${f(p.y + m[i]! * w)} ${f(q.x - w)} ${f(q.y - m[i + 1]! * w)} ${f(q.x)} ${f(q.y)}`;
  }
  return d;
}

export function seriesPath(runList: readonly XY[][], curve: LineCurve): string {
  return runList
    .map((r) =>
      r.length === 1
        ? `M${f(r[0]!.x)} ${f(r[0]!.y)}`
        : curve === 'monotoneX'
          ? monotonePath(r)
          : linearPath(r),
    )
    .join('');
}

// ---- labels -----------------------------------------------------------------

export interface LabelOptions {
  formatter?: (
    value: number,
    index: number,
    ticks: readonly number[],
  ) => unknown;
  prefix?: string;
  suffix?: string;
  decimals?: number;
}

/** Formats one tick; a throwing formatter falls back to the default label. */
export function formatTick(
  value: number,
  index: number,
  ticks: readonly number[],
  step: number,
  locale: string | undefined,
  labels: LabelOptions = {},
): string {
  let text: string | undefined;
  if (labels.formatter) {
    try {
      text = String(labels.formatter(value, index, ticks));
    } catch {
      text = undefined;
    }
  }
  if (text === undefined) {
    const digits =
      labels.decimals ??
      Math.min(6, Math.max(0, Math.ceil(-Math.log10(step || 1))));
    let body: string;
    try {
      body = new Intl.NumberFormat(locale, {
        minimumFractionDigits: labels.decimals ?? 0,
        maximumFractionDigits: digits,
      }).format(value);
    } catch {
      body = String(value);
    }
    text = `${labels.prefix ?? ''}${body}${labels.suffix ?? ''}`;
  }
  return text;
}
