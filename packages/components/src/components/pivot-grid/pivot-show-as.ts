/** Show values as: display transforms over raw aggregates. No DOM access. */
import type { PivotAxisNode } from './pivot-engine.js';

export type PivotShowAsMode =
  | 'none'
  | 'percentOfGrandTotal'
  | 'percentOfRowTotal'
  | 'percentOfColumnTotal'
  | 'percentOfParentRowTotal'
  | 'percentOfParentColumnTotal'
  | 'percentOfParentTotal'
  | 'differenceFrom'
  | 'percentDifferenceFrom'
  | 'runningTotal'
  | 'percentRunningTotal'
  | 'rankAscending'
  | 'rankDescending'
  | 'index';

export interface WarPivotGridShowValuesAs {
  mode: PivotShowAsMode;
  baseField?: string;
  /** A member key, `(previous)` or `(next)`. */
  baseItem?: string;
  missingBase?: 'empty' | 'zero';
  resetOnParent?: boolean;
  /** Running totals: `carry` shows the carried total on empty cells. */
  emptyCells?: 'carry' | 'empty';
  tieMethod?: 'competition' | 'dense' | 'ordinal';
  format?: { decimals?: number };
  highlightThreshold?: number;
}

export interface PivotShowAsInput {
  rowTree: PivotAxisNode;
  colTree: PivotAxisNode;
  /** Raw aggregates by cell key (`rowKey\u0001colKey`). */
  raw: ReadonlyMap<string, unknown>;
  config: WarPivotGridShowValuesAs;
  /** Whether the aggregate is additive (needed by `index`). */
  additive: boolean;
}

export interface PivotShowAsOutput {
  values: Map<string, number | undefined>;
  diagnostics: string[];
}

const SEP = '\u0001';
const pathKey = (p: readonly string[]): string =>
  p.map((k) => `\u0000${k}`).join('');
const splitKey = (k: string): [string[], string[]] => {
  const [r = '', c = ''] = k.split(SEP);
  return [r.split('\u0000').slice(1), c.split('\u0000').slice(1)];
};
const num = (v: unknown): number | undefined =>
  typeof v === 'number' && Number.isFinite(v) ? v : undefined;
const close = (a: number, b: number): boolean =>
  a === b || Math.abs(a - b) <= 1e-12 * Math.max(Math.abs(a), Math.abs(b));

/** Modes that need a base field, with their config errors. */
export function validateShowAs(
  config: WarPivotGridShowValuesAs,
  rowFields: readonly string[],
  colFields: readonly string[],
  rowLevels: readonly string[] = rowFields,
  colLevels: readonly string[] = colFields,
): string | undefined {
  const needs = [
    'differenceFrom',
    'percentDifferenceFrom',
    'runningTotal',
    'percentRunningTotal',
    'rankAscending',
    'rankDescending',
  ].includes(config.mode);
  if (needs && !config.baseField)
    return `showValuesAs "${config.mode}" needs a baseField`;
  if (
    config.baseField &&
    (needs ||
      config.mode === 'percentOfParentRowTotal' ||
      config.mode === 'percentOfParentColumnTotal' ||
      config.mode === 'percentOfParentTotal') &&
    !rowLevels.includes(config.baseField) &&
    !colLevels.includes(config.baseField)
  )
    return `baseField "${config.baseField}" is not on an axis`;
  return undefined;
}

function index(tree: PivotAxisNode): Map<string, PivotAxisNode> {
  const m = new Map<string, PivotAxisNode>();
  const walk = (n: PivotAxisNode) => {
    m.set(pathKey(n.path), n);
    n.children.forEach(walk);
  };
  walk(tree);
  return m;
}

export function applyShowValuesAs(input: PivotShowAsInput): PivotShowAsOutput {
  const { config, raw } = input;
  const out = new Map<string, number | undefined>();
  const diagnostics: string[] = [];
  const rows = index(input.rowTree);
  const cols = index(input.colTree);
  const get = (
    r: readonly string[],
    c: readonly string[],
  ): number | undefined => num(raw.get(`${pathKey(r)}${SEP}${pathKey(c)}`));
  const mode = config.mode;
  const baseField = config.baseField;

  const axisOf = (): 'rows' | 'columns' | undefined => {
    if (!baseField) return undefined;
    const has = (m: Map<string, PivotAxisNode>) =>
      [...m.values()].some((n) => n.level === baseField);
    return has(rows) ? 'rows' : has(cols) ? 'columns' : undefined;
  };
  const axis = axisOf();
  /** Depth index (in path) of the base field on its axis. */
  const baseIdx = (() => {
    const m = axis === 'rows' ? rows : cols;
    for (const n of m.values())
      if (n.level === baseField && n.path.length) return n.path.length - 1;
    return -1;
  })();
  if (
    baseField &&
    axis === undefined &&
    mode !== 'none' &&
    !mode.startsWith('percentOfParent')
  )
    diagnostics.push(`baseField "${baseField}" is not on an axis`);
  if (mode === 'index' && !input.additive)
    diagnostics.push('index needs an additive aggregate');

  const sibs = (m: Map<string, PivotAxisNode>, path: readonly string[]) =>
    m.get(pathKey(path.slice(0, -1)))?.children ?? [];

  const parentPath = (
    path: readonly string[],
    m: Map<string, PivotAxisNode>,
  ): string[] => {
    if (baseField && path.length > 0) {
      const n = m.get(pathKey(path));
      const own = n?.level === baseField;
      if (!own) {
        for (let i = path.length - 1; i >= 0; i -= 1) {
          const anc = m.get(pathKey(path.slice(0, i + 1)));
          if (anc?.level === baseField) return path.slice(0, i + 1);
        }
      }
    }
    return path.slice(0, -1);
  };

  const replace = (path: readonly string[], key: string): string[] => {
    const p = [...path];
    p[baseIdx] = key;
    return p;
  };

  for (const [k, v] of raw) {
    const [rp, cp] = splitKey(k);
    const x = num(v);
    let res: number | undefined;
    const div = (n: number | undefined, d: number | undefined) =>
      n === undefined || d === undefined || d === 0 ? undefined : n / d;
    switch (mode) {
      case 'none':
        res = x;
        break;
      case 'percentOfGrandTotal':
        res = div(x, get([], []));
        break;
      case 'percentOfRowTotal':
        res = div(x, get(rp, []));
        break;
      case 'percentOfColumnTotal':
        res = div(x, get([], cp));
        break;
      case 'percentOfParentRowTotal':
        res = div(x, get(rp.length ? parentPath(rp, rows) : rp, cp));
        break;
      case 'percentOfParentColumnTotal':
        res = div(x, get(rp, cp.length ? parentPath(cp, cols) : cp));
        break;
      case 'percentOfParentTotal':
        res = div(
          x,
          get(
            rp.length ? parentPath(rp, rows) : rp,
            cp.length ? parentPath(cp, cols) : cp,
          ),
        );
        break;
      case 'index': {
        if (!input.additive || x === undefined) break;
        const g = get([], []);
        const r = get(rp, []);
        const c = get([], cp);
        if (!g || !r || !c) break;
        if (g < 0 || r < 0 || c < 0) {
          if (!diagnostics.includes('index is empty for negative totals'))
            diagnostics.push('index is empty for negative totals');
          break;
        }
        res = (x * g) / (r * c);
        break;
      }
      default: {
        if (axis === undefined || baseIdx < 0) break;
        const own = axis === 'rows' ? rp : cp;
        if (own.length <= baseIdx) break; // total across the base field
        const m = axis === 'rows' ? rows : cols;
        const baseNode = m.get(pathKey(own.slice(0, baseIdx + 1)));
        if (!baseNode) break;
        const at = (key: string): number | undefined =>
          axis === 'rows'
            ? get(replace(rp, key), cp)
            : get(rp, replace(cp, key));
        const siblings = sibs(m, baseNode.path);
        if (mode === 'differenceFrom' || mode === 'percentDifferenceFrom') {
          if (x === undefined) break;
          const item = config.baseItem ?? '(previous)';
          const i = siblings.findIndex((s) => s.key === baseNode.key);
          let baseKey: string | undefined;
          if (item === '(previous)') baseKey = siblings[i - 1]?.key;
          else if (item === '(next)') baseKey = siblings[i + 1]?.key;
          else baseKey = siblings.find((s) => s.key === item)?.key;
          if (baseKey === undefined) {
            if (item === '(previous)' || item === '(next)') break;
            if (config.missingBase === 'zero') baseKey = undefined;
            else break;
          }
          let b = baseKey === undefined ? undefined : at(baseKey);
          if (b === undefined) {
            if (config.missingBase === 'zero') b = 0;
            else break;
          }
          res =
            mode === 'differenceFrom'
              ? x - b
              : b === 0
                ? undefined
                : (x - b) / Math.abs(b);
        } else if (mode === 'runningTotal' || mode === 'percentRunningTotal') {
          const group = config.resetOnParent
            ? siblings
            : levelNodes(m, baseNode.level);
          const upto = group.findIndex(
            (s) => pathKey(s.path) === pathKey(baseNode.path),
          );
          if (upto < 0) break;
          let acc = 0;
          let any = false;
          let total = 0;
          group.forEach((s, gi) => {
            const sv =
              axis === 'rows'
                ? get([...s.path, ...rp.slice(baseIdx + 1)], cp)
                : get(rp, [...s.path, ...cp.slice(baseIdx + 1)]);
            if (sv !== undefined) total += sv;
            if (gi <= upto && sv !== undefined) {
              acc += sv;
              any = true;
            }
          });
          if (x === undefined && config.emptyCells === 'empty') break;
          if (!any) break;
          res =
            mode === 'runningTotal'
              ? acc
              : total === 0
                ? undefined
                : acc / total;
        } else {
          // rank among the siblings sharing the parent and the other path
          if (x === undefined) break;
          const vals: { key: string; v: number }[] = [];
          for (const s of siblings) {
            const sv = at(s.key);
            if (sv !== undefined) vals.push({ key: s.key, v: sv });
          }
          const desc = mode === 'rankDescending';
          const ahead = (a: number, b: number) =>
            close(a, b) ? false : desc ? a > b : a < b;
          const tie = config.tieMethod ?? 'competition';
          if (tie === 'ordinal') {
            let r = 0;
            for (const e of vals) {
              r += 1;
              if (e.key === baseNode.key) break;
            }
            res = r;
          } else if (tie === 'dense') {
            const better: number[] = [];
            for (const e of vals)
              if (ahead(e.v, x) && !better.some((b) => close(b, e.v)))
                better.push(e.v);
            res = better.length + 1;
          } else res = vals.filter((e) => ahead(e.v, x)).length + 1;
        }
      }
    }
    out.set(k, res);
  }
  return { values: out, diagnostics };
}

/** Every node of one level, in display (depth first) order. */
function levelNodes(
  m: Map<string, PivotAxisNode>,
  level: string,
): PivotAxisNode[] {
  const list = [...m.values()].filter((n) => n.level === level);
  const order = new Map<PivotAxisNode, number>();
  let i = 0;
  const walk = (n: PivotAxisNode) => {
    order.set(n, i++);
    n.children.forEach(walk);
  };
  const root = m.get('');
  if (root) walk(root);
  return list.sort((a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0));
}
