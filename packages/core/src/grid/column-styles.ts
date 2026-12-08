/**
 * GRID-A07-F20, F21: safe inline cell styles and declarative conditional
 * formatting. Styles go through CSSOM setters, so a strict CSP allows them.
 */

export type CellStyle = Readonly<Record<string, string | number>>;

export interface StyleRule {
  readonly when: (value: unknown, row: unknown) => boolean;
  readonly style: CellStyle;
}

export const defaultStyleProperties: readonly string[] = Object.freeze([
  'color',
  'background',
  'background-color',
  'background-image',
  'font-weight',
  'font-style',
  'text-decoration',
  'text-align',
  'border-color',
  'box-shadow',
  'opacity',
]);

const unsafe =
  /url\s*\(|expression\s*\(|javascript:|image-set\s*\(|@import|\\/iu;

const kebab = (name: string) =>
  name.replace(/[A-Z]/gu, (letter) => `-${letter.toLowerCase()}`);

export function createCellStyler(
  options: {
    readonly allowedStyleProperties?: readonly string[];
    readonly onWarning?: (message: string) => void;
  } = {},
) {
  const allowed = new Set(
    options.allowedStyleProperties ?? defaultStyleProperties,
  );
  const warn = options.onWarning ?? ((message) => console.warn(message));
  const warned = new Set<string>();
  const applied = new WeakMap<HTMLElement, string[]>();
  return {
    /** Applies the styles and removes whatever an earlier call set. */
    apply(element: HTMLElement, ...styles: (CellStyle | undefined)[]): void {
      for (const name of applied.get(element) ?? [])
        element.style.removeProperty(name);
      const names: string[] = [];
      for (const style of styles)
        for (const [key, raw] of Object.entries(style ?? {})) {
          const name = kebab(key);
          const value = String(raw);
          const problem = !allowed.has(name)
            ? `Style property "${name}" is not allowed.`
            : unsafe.test(value)
              ? `Unsafe value for "${name}" was rejected.`
              : undefined;
          if (problem) {
            if (!warned.has(problem)) warn(problem);
            warned.add(problem);
            continue;
          }
          element.style.setProperty(name, value);
          names.push(name);
        }
      applied.set(element, names);
    },
    /** Resolves `cellStyle` and every matching `styleRules` entry for a value. */
    resolve(
      value: unknown,
      row: unknown,
      cellStyle?: (value: unknown, row: unknown) => CellStyle | undefined,
      rules: readonly StyleRule[] = [],
    ): CellStyle {
      return Object.assign(
        {},
        cellStyle?.(value, row),
        ...rules.filter((r) => r.when(value, row)).map((r) => r.style),
      ) as CellStyle;
    },
  };
}

export type ConditionalTone = 'danger' | 'warning' | 'success' | 'primary';

export type ConditionalRule = {
  readonly id: string;
  readonly columnId: string;
  readonly stopIfTrue?: boolean;
} & (
  | { readonly type: 'colorScale'; readonly tones: readonly ConditionalTone[] }
  | { readonly type: 'dataBar'; readonly tone?: ConditionalTone }
  | { readonly type: 'iconSet'; readonly set: 'arrows' | 'status' }
  | {
      readonly type: 'topN' | 'bottomN';
      readonly n: number;
      readonly tone: ConditionalTone;
    }
  | {
      readonly type: 'aboveAverage' | 'belowAverage';
      readonly tone: ConditionalTone;
    }
);

export interface ConditionalResult {
  readonly style: CellStyle;
  readonly icon?: { readonly symbol: string; readonly label: string };
}

export interface ColumnStatistics {
  readonly count: number;
  readonly min: number;
  readonly max: number;
  readonly average: number;
  percentile(p: number): number;
}

const icons = {
  arrows: [
    ['▼', 'Low'],
    ['▶', 'Middle'],
    ['▲', 'High'],
  ],
  status: [
    ['✕', 'Off track'],
    ['!', 'At risk'],
    ['✓', 'On track'],
  ],
} as const;

const tint = (tone: ConditionalTone, percent: number) =>
  `color-mix(in srgb, var(--war-color-${tone}) ${percent}%, transparent)`;

export interface ConditionalFormatOptions {
  readonly rules?: readonly ConditionalRule[];
  readonly getRows: () => readonly object[];
  readonly getValue?: (row: object, columnId: string) => unknown;
  readonly onConditionalFormatChange?: (
    rules: readonly ConditionalRule[],
  ) => void;
}

/**
 * Rules are plain JSON. They run in array order for a column; a matching rule
 * with `stopIfTrue` stops the later ones, and earlier rules win on conflicts.
 */
export function createConditionalFormat(options: ConditionalFormatOptions) {
  let rules = [...(options.rules ?? [])];
  const read =
    options.getValue ??
    ((row: object, id: string) => (row as Record<string, unknown>)[id]);
  const cache = new Map<
    string,
    { rows: readonly object[]; sorted: number[]; sum: number }
  >();

  const sortedValues = (columnId: string) => {
    const rows = options.getRows();
    const hit = cache.get(columnId);
    if (hit?.rows === rows) return hit;
    const numbers = (list: readonly object[]) =>
      list
        .map((row) => read(row, columnId))
        .filter(
          (v): v is number => typeof v === 'number' && Number.isFinite(v),
        );
    let sorted: number[];
    let sum: number;
    const position = (list: number[], v: number) => {
      let low = 0;
      let high = list.length;
      while (low < high) {
        const mid = (low + high) >> 1;
        if ((list[mid] as number) < v) low = mid + 1;
        else high = mid;
      }
      return low;
    };
    let changed: { removed: object[]; added: object[] } | undefined;
    if (hit) {
      const before = new Set(hit.rows);
      const after = new Set(rows);
      const removed = hit.rows.filter((row) => !after.has(row));
      const added = rows.filter((row) => !before.has(row));
      if (removed.length + added.length < rows.length / 4)
        changed = { removed, added };
    }
    if (hit && changed) {
      sorted = [...hit.sorted];
      sum = hit.sum;
      for (const v of numbers(changed.removed)) {
        sorted.splice(position(sorted, v), 1);
        sum -= v;
      }
      for (const v of numbers(changed.added)) {
        sorted.splice(position(sorted, v), 0, v);
        sum += v;
      }
    } else {
      sorted = numbers(rows).sort((a, b) => a - b);
      sum = sorted.reduce((total, v) => total + v, 0);
    }
    const entry = { rows, sorted, sum };
    cache.set(columnId, entry);
    return entry;
  };

  const statistics = (columnId: string): ColumnStatistics => {
    const { sorted, sum } = sortedValues(columnId);
    return {
      count: sorted.length,
      min: sorted[0] ?? 0,
      max: sorted[sorted.length - 1] ?? 0,
      average: sorted.length ? sum / sorted.length : 0,
      percentile: (p) =>
        sorted[Math.round((sorted.length - 1) * Math.min(1, Math.max(0, p)))] ??
        0,
    };
  };

  const evaluate = (columnId: string, value: unknown): ConditionalResult => {
    const style: Record<string, string | number> = {};
    let icon: ConditionalResult['icon'];
    if (typeof value !== 'number' || !Number.isFinite(value)) return { style };
    for (const rule of rules) {
      if (rule.columnId !== columnId) continue;
      const stats = statistics(columnId);
      const ratio =
        stats.max === stats.min
          ? 1
          : (value - stats.min) / (stats.max - stats.min);
      let matched = true;
      const next: Record<string, string> = {};
      if (rule.type === 'colorScale') {
        const index = Math.round(ratio * (rule.tones.length - 1));
        const tone =
          rule.tones[Math.min(rule.tones.length - 1, Math.max(0, index))];
        if (tone) next['background-color'] = tint(tone, 28);
      } else if (rule.type === 'dataBar') {
        const color = tint(rule.tone ?? 'primary', 32);
        next['background-image'] =
          `linear-gradient(to right, ${color} ${Math.round(ratio * 100)}%, transparent ${Math.round(ratio * 100)}%)`;
      } else if (rule.type === 'iconSet') {
        const [symbol, label] = icons[rule.set][
          Math.min(2, Math.max(0, Math.floor(ratio * 3)))
        ] as readonly [string, string];
        icon ??= { symbol, label };
      } else {
        const { sorted, average } = {
          ...sortedValues(columnId),
          average: stats.average,
        };
        if (rule.type === 'topN')
          matched =
            value >= (sorted[Math.max(0, sorted.length - rule.n)] ?? Infinity);
        else if (rule.type === 'bottomN')
          matched =
            value <= (sorted[Math.min(sorted.length, rule.n) - 1] ?? -Infinity);
        else
          matched =
            rule.type === 'aboveAverage' ? value > average : value < average;
        if (matched) {
          next['background-color'] = tint(rule.tone, 30);
          next['font-weight'] = '600';
        }
      }
      for (const [key, v] of Object.entries(next)) style[key] ??= v;
      if (matched && rule.stopIfTrue) break;
    }
    return icon ? { style, icon } : { style };
  };

  const setRules = (next: readonly ConditionalRule[]) => {
    rules = [...next];
    options.onConditionalFormatChange?.(rules);
  };

  return {
    evaluate,
    statistics,
    getRules: (): readonly ConditionalRule[] => rules,
    addRule: (rule: ConditionalRule) =>
      setRules([...rules.filter((r) => r.id !== rule.id), rule]),
    removeRule: (id: string) => setRules(rules.filter((r) => r.id !== id)),
    getState: () => JSON.stringify({ conditionalFormat: rules }),
    setState(state: string) {
      const parsed = JSON.parse(state) as {
        conditionalFormat?: ConditionalRule[];
      };
      if (Array.isArray(parsed.conditionalFormat))
        setRules(
          parsed.conditionalFormat.filter(
            (r) => typeof r?.id === 'string' && typeof r.columnId === 'string',
          ),
        );
    },
  };
}
