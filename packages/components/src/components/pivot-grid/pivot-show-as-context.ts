import type { PivotAxisNode } from './pivot-engine.js';
import type { PivotShowAsInput } from './pivot-show-as-types.js';
import { index, num, pathKey, SEP } from './pivot-show-as-keys.js';

type NodeMap = Map<string, PivotAxisNode>;

/** What every show-values-as calculation reads. */
export interface ShowAsContext {
  input: PivotShowAsInput;
  rows: NodeMap;
  cols: NodeMap;
  axis: 'rows' | 'columns' | undefined;
  /** Depth index (in path) of the base field on its axis. */
  baseIdx: number;
  diagnostics: string[];
}

/** Finds the axis that holds the base field. */
function findBaseAxis(
  baseField: string | undefined,
  rows: NodeMap,
  cols: NodeMap,
): 'rows' | 'columns' | undefined {
  if (!baseField) return undefined;
  const has = (m: NodeMap) => [...m.values()].some((n) => n.level === baseField);
  return has(rows) ? 'rows' : has(cols) ? 'columns' : undefined;
}

/** Builds the indexes, the base axis and the validation diagnostics. */
export function createShowAsContext(input: PivotShowAsInput): ShowAsContext {
  const { config } = input;
  const diagnostics: string[] = [];
  const rows = index(input.rowTree);
  const cols = index(input.colTree);
  const axis = findBaseAxis(config.baseField, rows, cols);
  let baseIdx = -1;
  for (const n of (axis === 'rows' ? rows : cols).values())
    if (n.level === config.baseField && n.path.length) {
      baseIdx = n.path.length - 1;
      break;
    }
  if (
    config.baseField &&
    axis === undefined &&
    config.mode !== 'none' &&
    !config.mode.startsWith('percentOfParent')
  )
    diagnostics.push(`baseField "${config.baseField}" is not on an axis`);
  if (config.mode === 'index' && !input.additive)
    diagnostics.push('index needs an additive aggregate');
  return { input, rows, cols, axis, baseIdx, diagnostics };
}

/** Raw aggregate at a row path and a column path. */
export function rawAt(
  ctx: ShowAsContext,
  r: readonly string[],
  c: readonly string[],
): number | undefined {
  return num(ctx.input.raw.get(`${pathKey(r)}${SEP}${pathKey(c)}`));
}

/** Siblings of the node at a path. */
export function siblingsOf(m: NodeMap, path: readonly string[]) {
  return m.get(pathKey(path.slice(0, -1)))?.children ?? [];
}

/** Path of the parent that counts as the base of a percent-of-parent. */
export function parentPathOf(
  ctx: ShowAsContext,
  path: readonly string[],
  m: NodeMap,
): string[] {
  const baseField = ctx.input.config.baseField;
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
}

/** Copy of a path with the base field member replaced. */
export function replaceBase(
  ctx: ShowAsContext,
  path: readonly string[],
  key: string,
): string[] {
  const p = [...path];
  p[ctx.baseIdx] = key;
  return p;
}
