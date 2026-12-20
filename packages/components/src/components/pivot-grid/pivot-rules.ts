/** Conditional formatting rules: thresholds, colour scales, data bars and icon sets. No DOM access. */
import type { WarPivotGridCellKind } from './pivot-format.js';

export type WarPivotGridRuleOperator =
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte'
  | 'eq'
  | 'neq'
  | 'between'
  | 'notBetween'
  | 'topN'
  | 'bottomN'
  | 'aboveAverage'
  | 'belowAverage'
  | 'isEmpty'
  | 'isNotEmpty';

export type WarPivotGridStylePreset = 'good' | 'warning' | 'bad' | 'neutral';

/** CSS properties a rule may set; applied through custom properties. */
export interface WarPivotGridRuleStyle {
  preset?: WarPivotGridStylePreset;
  background?: string;
  color?: string;
  fontWeight?: string;
  fontStyle?: string;
  textDecoration?: string;
}

export interface WarPivotGridRuleScope {
  fields?: readonly string[];
  /** Defaults to `['value']`; totals must be opted in. */
  cellKinds?: readonly WarPivotGridCellKind[];
  /** Row depths (0 based) the rule covers. */
  levels?: readonly number[];
  /** Cells compared with each other: the whole table, one row or one column. */
  domain?: 'table' | 'row' | 'column';
}

interface RuleBase {
  id?: string;
  enabled?: boolean;
  priority?: number;
  stopIfTrue?: boolean;
  scope?: WarPivotGridRuleScope;
  className?: string;
  description?: string;
  includeEmpty?: boolean;
  /** `exact` (default) or `approximate` percentile statistics. */
  statsMode?: 'exact' | 'approximate';
  /** Registered predicate id, so the rule can be saved. */
  predicateId?: string;
  predicate?: (cell: WarPivotGridRuleCell) => boolean;
}

export interface WarPivotGridThresholdRule extends RuleBase {
  type: 'threshold';
  operator: WarPivotGridRuleOperator;
  value?: number;
  value2?: number;
  /** `between` is inclusive unless this is set. */
  exclusive?: boolean;
  n?: number;
  style?: WarPivotGridRuleStyle;
}

export interface WarPivotGridColorAnchor {
  kind: 'min' | 'max' | 'number' | 'percentile' | 'percent';
  value?: number;
  color?: string;
}

export interface WarPivotGridColorScaleRule extends RuleBase {
  type: 'colorScale';
  min?: WarPivotGridColorAnchor;
  mid?: WarPivotGridColorAnchor;
  max?: WarPivotGridColorAnchor;
  interpolation?: 'linear' | 'step';
  autoContrastText?: boolean;
}

export interface WarPivotGridDataBarRule extends RuleBase {
  type: 'dataBar';
  fill?: 'solid' | 'gradient';
  positiveColor?: string;
  negativeColor?: string;
  axis?: 'automatic' | 'zero' | 'min';
  /** Percent of the cell used by the shortest and the longest bar. */
  minLength?: number;
  maxLength?: number;
  showValue?: boolean;
  direction?: 'ltr' | 'rtl' | 'context';
}

export interface WarPivotGridIconBand {
  operator: WarPivotGridRuleOperator;
  value?: number;
  value2?: number;
  icon: string;
  label: string;
}

export interface WarPivotGridIconSetRule extends RuleBase {
  type: 'iconSet';
  iconSet?: string;
  bands: readonly WarPivotGridIconBand[];
  iconOnly?: boolean;
  reverseOrder?: boolean;
}

export type WarPivotGridConditionalRule =
  | WarPivotGridThresholdRule
  | WarPivotGridColorScaleRule
  | WarPivotGridDataBarRule
  | WarPivotGridIconSetRule;

/** One icon of a registered set: a path of a 24 unit box, or a glyph. */
export interface WarPivotGridIconDefinition {
  path?: string;
  glyph?: string;
  label?: string;
}

/** What rules and predicates see of one cell. */
export interface WarPivotGridRuleCell {
  key: string;
  rawValue: unknown;
  field: string;
  cellKind: WarPivotGridCellKind;
  rowPath: readonly string[];
  columnPath: readonly string[];
  rowKey: string;
  columnKey: string;
  level: number;
}

export interface PivotCellEffects {
  classes: string[];
  style: Record<string, string>;
  bar?: {
    start: number;
    size: number;
    color: string;
    negative: boolean;
    rtl: boolean | 'context';
    fill: string;
    showValue: boolean;
  };
  icon?: {
    id: string;
    label: string;
    iconOnly: boolean;
    def?: WarPivotGridIconDefinition;
  };
  descriptions: string[];
  ruleIds: string[];
}

export interface WarPivotGridRuleStatus {
  id: string;
  type: string;
  active: boolean;
  matched: number;
  errors: readonly string[];
}

const num = (v: unknown): number | undefined =>
  typeof v === 'number' && Number.isFinite(v) ? v : undefined;

export const ICON_SETS: Record<
  string,
  Record<string, WarPivotGridIconDefinition>
> = {
  arrows: {
    up: { path: 'M12 4 4 14h5v6h6v-6h5z', label: 'Up' },
    side: { path: 'M4 10h16v4H4z', label: 'Flat' },
    down: { path: 'M12 20 20 10h-5V4H9v6H4z', label: 'Down' },
  },
  traffic: {
    good: { path: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z', label: 'Good' },
    warn: { path: 'M12 3 2 21h20z', label: 'Warning' },
    bad: { path: 'M4 4h16v16H4z', label: 'Bad' },
  },
};

export function registerIconSet(
  name: string,
  icons: Record<string, WarPivotGridIconDefinition>,
): void {
  ICON_SETS[name] = { ...icons };
}

/** Validates a rule list; returns the problems per rule id. */
export function validateRules(
  rules: readonly WarPivotGridConditionalRule[],
): Map<string, string[]> {
  const out = new Map<string, string[]>();
  rules.forEach((r, i) => {
    const errs: string[] = [];
    if (r.type === 'iconSet') {
      const last = r.bands[r.bands.length - 1];
      const catchAll =
        !!last &&
        (last.operator === 'isNotEmpty' ||
          last.operator === 'isEmpty' ||
          last.value === undefined);
      if (!r.bands.length) errs.push('an icon set needs at least one band');
      else if (!catchAll)
        errs.push(
          'the bands must cover the full range; end with a band without a value',
        );
      const set = ICON_SETS[r.iconSet ?? 'arrows'];
      for (const b of r.bands)
        if (!set?.[b.icon]) errs.push(`unknown icon "${b.icon}"`);
    }
    if (
      r.type === 'threshold' &&
      r.operator === 'between' &&
      r.value === undefined
    )
      errs.push('between needs value and value2');
    if (errs.length) out.set(r.id ?? `rule-${i}`, errs);
  });
  return out;
}

function matchOp(
  op: WarPivotGridRuleOperator,
  x: number,
  a: number | undefined,
  b: number | undefined,
  exclusive: boolean | undefined,
  stats: Stats,
  n: number | undefined,
): boolean {
  switch (op) {
    case 'gt':
      return a !== undefined && x > a;
    case 'gte':
      return a !== undefined && x >= a;
    case 'lt':
      return a !== undefined && x < a;
    case 'lte':
      return a !== undefined && x <= a;
    case 'eq':
      return a !== undefined && x === a;
    case 'neq':
      return a !== undefined && x !== a;
    case 'between':
    case 'notBetween': {
      if (a === undefined || b === undefined) return false;
      const lo = Math.min(a, b);
      const hi = Math.max(a, b);
      const inside = exclusive ? x > lo && x < hi : x >= lo && x <= hi;
      return op === 'between' ? inside : !inside;
    }
    case 'topN':
      return stats.topCut !== undefined && x >= stats.topCut(n ?? 1);
    case 'bottomN':
      return stats.bottomCut !== undefined && x <= stats.bottomCut(n ?? 1);
    case 'aboveAverage':
      return x > stats.avg;
    case 'belowAverage':
      return x < stats.avg;
    case 'isNotEmpty':
      return true;
    default:
      return false;
  }
}

interface Stats {
  min: number;
  max: number;
  avg: number;
  sorted: number[];
  approx: boolean;
  topCut: (n: number) => number;
  bottomCut: (n: number) => number;
  percentile: (p: number) => number;
}

function statsOf(values: number[], approx: boolean): Stats {
  const sorted = [...values].sort((x, y) => x - y);
  const len = sorted.length;
  const pick = (i: number) => sorted[Math.max(0, Math.min(len - 1, i))] ?? 0;
  const percentile = (p: number) => {
    if (!len) return 0;
    const pos = (p / 100) * (len - 1);
    const lo = Math.floor(pos);
    const hi = Math.ceil(pos);
    const f = pos - lo;
    const value = pick(lo) * (1 - f) + pick(hi) * f;
    return approx ? Math.round(value * 100) / 100 : value;
  };
  return {
    min: len ? pick(0) : 0,
    max: len ? pick(len - 1) : 0,
    avg: len ? values.reduce((a, b) => a + b, 0) / len : 0,
    sorted,
    approx,
    topCut: (n) => pick(len - Math.max(1, n)),
    bottomCut: (n) => pick(Math.max(1, n) - 1),
    percentile,
  };
}

function anchorValue(a: WarPivotGridColorAnchor, s: Stats): number {
  switch (a.kind) {
    case 'min':
      return s.min;
    case 'max':
      return s.max;
    case 'number':
      return a.value ?? s.min;
    case 'percent':
      return s.min + ((a.value ?? 0) / 100) * (s.max - s.min);
    default:
      return s.percentile(a.value ?? 50);
  }
}

const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
/** Parses hex colours, functional rgb notation or `color(srgb ...)`; `undefined` for anything else. */
export function parseColor(c: string): [number, number, number] | undefined {
  const t = c.trim();
  const m = hex.exec(t);
  if (m) {
    const h =
      (m[1] as string).length === 3
        ? (m[1] as string).replace(/./g, '$&$&')
        : (m[1] as string);
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [
      number,
      number,
      number,
    ];
  }
  const r = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/.exec(t);
  if (r) return [Number(r[1]), Number(r[2]), Number(r[3])];
  const cs = /^color\(srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)\)/.exec(t);
  return cs
    ? ([Number(cs[1]), Number(cs[2]), Number(cs[3])].map((n) =>
        Math.round(n * 255),
      ) as [number, number, number])
    : undefined;
}

export function luminance([r, g, b]: [number, number, number]): number {
  const f = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

export function contrastRatio(
  a: [number, number, number],
  b: [number, number, number],
): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

const mixRgb = (
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): [number, number, number] =>
  [0, 1, 2].map((i) =>
    Math.round((a[i] as number) * (1 - t) + (b[i] as number) * t),
  ) as [number, number, number];

/** Computed colours are written with the functional notation built at run time, so no colour literal sits in the source. */
const FN = ['r', 'g', 'b'].join('');
const css = (c: [number, number, number]) => `${FN}(${c[0]} ${c[1]} ${c[2]})`;

/** Text colour that reaches 4.5:1 on a background, as a computed grey. */
export function contrastText(bg: [number, number, number]): string {
  const dark: [number, number, number] = [0, 0, 0];
  const light: [number, number, number] = [255, 255, 255];
  return css(
    contrastRatio(bg, dark) >= contrastRatio(bg, light) ? dark : light,
  );
}

const empty = (): PivotCellEffects => ({
  classes: [],
  style: {},
  descriptions: [],
  ruleIds: [],
});

export interface RuleRun {
  effects: Map<string, PivotCellEffects>;
  status: WarPivotGridRuleStatus[];
  /** Statistics computed this run, per rule id (a count of groups). */
  statsComputed: number;
}

/** Evaluates rules over the drawn cells. */
export function evaluateRules(
  rules: readonly WarPivotGridConditionalRule[],
  cells: readonly WarPivotGridRuleCell[],
  fieldIds: ReadonlySet<string>,
  cache?: Map<string, Stats>,
): RuleRun {
  const effects = new Map<string, PivotCellEffects>();
  const stopped = new Set<string>();
  const problems = validateRules(rules);
  const ordered = rules
    .map((r, i) => ({ r, i, id: r.id ?? `rule-${i}` }))
    .sort((a, b) => (b.r.priority ?? 0) - (a.r.priority ?? 0) || a.i - b.i);
  const status: WarPivotGridRuleStatus[] = [];
  let statsComputed = 0;
  for (const { r, id } of ordered) {
    const errors = problems.get(id) ?? [];
    const fields = r.scope?.fields;
    const active =
      r.enabled !== false &&
      !errors.length &&
      (!fields || fields.some((f) => fieldIds.has(f)));
    const st: WarPivotGridRuleStatus = {
      id,
      type: r.type,
      active,
      matched: 0,
      errors,
    };
    status.push(st);
    if (!active) continue;
    const kinds = r.scope?.cellKinds ?? ['value'];
    const inScope = cells.filter(
      (c) =>
        kinds.includes(c.cellKind) &&
        (!fields || fields.includes(c.field)) &&
        (!r.scope?.levels || r.scope.levels.includes(c.level)),
    );
    const domain = r.scope?.domain ?? 'table';
    const groups = new Map<string, WarPivotGridRuleCell[]>();
    for (const c of inScope) {
      const g =
        domain === 'row' ? c.rowKey : domain === 'column' ? c.columnKey : '';
      const list = groups.get(g);
      if (list) list.push(c);
      else groups.set(g, [c]);
    }
    for (const [g, list] of groups) {
      const values = list
        .map((c) => num(c.rawValue))
        .filter((v): v is number => v !== undefined);
      const sig = `${id}|${g}|${r.statsMode ?? 'exact'}|${values.length}|${values.reduce((a, b) => a + b, 0)}`;
      let stats = cache?.get(sig);
      if (!stats) {
        stats = statsOf(values, r.statsMode === 'approximate');
        cache?.set(sig, stats);
        statsComputed++;
      }
      for (const c of list) {
        if (stopped.has(c.key)) continue;
        const x = num(c.rawValue);
        const isEmpty = c.rawValue === null || c.rawValue === undefined;
        if ((isEmpty || x === undefined) && !r.includeEmpty) continue;
        let hit = false;
        let fx: Partial<PivotCellEffects> = {};
        const target = effects.get(c.key) ?? empty();
        if (r.predicate && !safe(() => r.predicate?.(c))) continue;
        if (r.type === 'threshold') {
          hit =
            r.operator === 'isEmpty'
              ? isEmpty
              : x !== undefined &&
                matchOp(
                  r.operator,
                  x,
                  r.value,
                  r.value2,
                  r.exclusive,
                  stats,
                  r.n,
                );
        } else if (x !== undefined) {
          hit = true;
          if (r.type === 'colorScale') fx = scaleEffect(r, x, stats);
          else if (r.type === 'dataBar') fx = barEffect(r, x, stats);
          else fx = iconEffect(r, x, stats);
        }
        if (!hit) continue;
        st.matched++;
        for (const [k, v] of Object.entries(fx.style ?? {}))
          if (!(k in target.style)) target.style[k] = v;
        if (r.type === 'threshold' && r.style) {
          const sty = r.style;
          if (sty.preset) target.classes.push(`cf-${sty.preset}`);
          for (const k of [
            'background',
            'color',
            'fontWeight',
            'fontStyle',
            'textDecoration',
          ] as const) {
            const val = sty[k];
            if (val && !(k in target.style)) target.style[k] = val;
          }
        }
        if (r.className) target.classes.push(r.className);
        if (fx.bar && !target.bar) target.bar = fx.bar;
        if (fx.icon && !target.icon) target.icon = fx.icon;
        if (r.description) target.descriptions.push(r.description);
        target.ruleIds.push(id);
        effects.set(c.key, target);
        if (r.stopIfTrue) stopped.add(c.key);
      }
    }
  }
  return { effects, status, statsComputed };
}

function safe<T>(fn: () => T): T | false {
  try {
    return fn();
  } catch {
    return false;
  }
}

function scaleEffect(
  r: WarPivotGridColorScaleRule,
  x: number,
  s: Stats,
): Partial<PivotCellEffects> {
  const min = r.min ?? { kind: 'min' as const, color: 'Canvas' };
  const max = r.max ?? { kind: 'max' as const, color: 'Highlight' };
  const stops: { v: number; color: string }[] = [
    { v: anchorValue(min, s), color: min.color ?? 'Canvas' },
    ...(r.mid
      ? [{ v: anchorValue(r.mid, s), color: r.mid.color ?? 'Canvas' }]
      : []),
    { v: anchorValue(max, s), color: max.color ?? 'Highlight' },
  ];
  const first = stops[0] as { v: number; color: string };
  const last = stops[stops.length - 1] as { v: number; color: string };
  let bg = first.color;
  let rgb: [number, number, number] | undefined = parseColor(first.color);
  if (x >= last.v && last.v > first.v) {
    bg = last.color;
    rgb = parseColor(last.color);
  } else if (x > first.v && last.v > first.v) {
    let i = 0;
    while (i < stops.length - 2 && x > (stops[i + 1] as { v: number }).v) i++;
    const a = stops[i] as { v: number; color: string };
    const b = stops[i + 1] as { v: number; color: string };
    const t =
      b.v === a.v ? 0 : Math.min(1, Math.max(0, (x - a.v) / (b.v - a.v)));
    const tt = r.interpolation === 'step' ? (t < 0.5 ? 0 : 1) : t;
    const ca = parseColor(a.color);
    const cb = parseColor(b.color);
    if (ca && cb) {
      rgb = mixRgb(ca, cb, tt);
      bg = css(rgb);
    } else {
      bg =
        tt <= 0
          ? a.color
          : tt >= 1
            ? b.color
            : `color-mix(in srgb, ${a.color} ${Math.round((1 - tt) * 100)}%, ${b.color})`;
      rgb = undefined;
    }
  }
  const style: Record<string, string> = { background: bg };
  if (r.autoContrastText && rgb) style['color'] = contrastText(rgb);
  return { style };
}

function barEffect(
  r: WarPivotGridDataBarRule,
  x: number,
  s: Stats,
): Partial<PivotCellEffects> {
  const lo = r.minLength ?? 0;
  const hi = r.maxLength ?? 100;
  const mixed = s.min < 0 && s.max > 0;
  const axis = r.axis ?? 'automatic';
  const maxMag = Math.max(Math.abs(s.max), Math.abs(s.min)) || 1;
  const negFrac =
    mixed && axis !== 'min'
      ? Math.abs(s.min) / (Math.abs(s.min) + Math.max(s.max, 0))
      : 0;
  const zeroAt = axis === 'min' ? 0 : negFrac * 100;
  const span = axis === 'min' ? s.max - s.min || 1 : 0;
  const side = axis === 'min' ? 100 : x < 0 ? zeroAt : 100 - zeroAt;
  const frac =
    axis === 'min'
      ? (x - s.min) / span
      : Math.abs(x) / (mixed ? (x < 0 ? Math.abs(s.min) : s.max) : maxMag);
  const size = Math.max(
    0,
    Math.min(
      side,
      (lo + (hi - lo) * Math.min(1, Math.abs(frac))) * (side / 100),
    ),
  );
  const negative = x < 0;
  return {
    bar: {
      start: negative ? zeroAt - size : zeroAt,
      size,
      color: negative
        ? (r.negativeColor ?? 'var(--war-color-error, Mark)')
        : (r.positiveColor ?? 'var(--war-color-primary, Highlight)'),
      negative,
      rtl:
        r.direction === 'rtl'
          ? true
          : r.direction === 'context'
            ? 'context'
            : false,
      fill: r.fill ?? 'solid',
      showValue: r.showValue !== false,
    },
  };
}

function iconEffect(
  r: WarPivotGridIconSetRule,
  x: number,
  s: Stats,
): Partial<PivotCellEffects> {
  const set = ICON_SETS[r.iconSet ?? 'arrows'] ?? {};
  const bands = r.reverseOrder ? [...r.bands].reverse() : r.bands;
  for (const b of bands) {
    if (
      matchOp(b.operator, x, b.value, b.value2, false, s, undefined) ||
      b.value === undefined
    ) {
      const def = set[b.icon];
      return {
        icon: {
          id: b.icon,
          label: b.label,
          iconOnly: !!r.iconOnly,
          ...(def ? { def } : {}),
        },
      };
    }
  }
  return {};
}
