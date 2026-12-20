import type { PivotAxisNode } from './pivot-engine.js';
import { close, levelNodes, pathKey } from './pivot-show-as-keys.js';
import { rawAt, replaceBase, siblingsOf } from './pivot-show-as-context.js';
import type { ShowAsContext } from './pivot-show-as-context.js';

/** The base-field member of a cell and how to read its siblings' values. */
interface BaseCell {
  m: Map<string, PivotAxisNode>;
  baseNode: PivotAxisNode;
  siblings: PivotAxisNode[];
  rp: string[];
  cp: string[];
  x: number | undefined;
  at: (key: string) => number | undefined;
}

/** Difference or percent difference from a base item. */
function differenceFrom(ctx: ShowAsContext, b: BaseCell): number | undefined {
  const { config } = ctx.input;
  const { x, siblings, baseNode } = b;
  if (x === undefined) return undefined;
  const item = config.baseItem ?? '(previous)';
  const i = siblings.findIndex((s) => s.key === baseNode.key);
  let baseKey: string | undefined;
  if (item === '(previous)') baseKey = siblings[i - 1]?.key;
  else if (item === '(next)') baseKey = siblings[i + 1]?.key;
  else baseKey = siblings.find((s) => s.key === item)?.key;
  if (baseKey === undefined) {
    if (item === '(previous)' || item === '(next)') return undefined;
    if (config.missingBase !== 'zero') return undefined;
  }
  let base = baseKey === undefined ? undefined : b.at(baseKey);
  if (base === undefined) {
    if (config.missingBase === 'zero') base = 0;
    else return undefined;
  }
  return config.mode === 'differenceFrom'
    ? x - base
    : base === 0
      ? undefined
      : (x - base) / Math.abs(base);
}

/** Running total, or its percent of the group total. */
function runningTotal(ctx: ShowAsContext, b: BaseCell): number | undefined {
  const { config } = ctx.input;
  const { axis, baseIdx } = ctx;
  const { baseNode, siblings, rp, cp, x } = b;
  const group = config.resetOnParent
    ? siblings
    : levelNodes(b.m, baseNode.level);
  const upto = group.findIndex(
    (s) => pathKey(s.path) === pathKey(baseNode.path),
  );
  if (upto < 0) return undefined;
  let acc = 0;
  let any = false;
  let total = 0;
  group.forEach((s, gi) => {
    const sv =
      axis === 'rows'
        ? rawAt(ctx, [...s.path, ...rp.slice(baseIdx + 1)], cp)
        : rawAt(ctx, rp, [...s.path, ...cp.slice(baseIdx + 1)]);
    if (sv !== undefined) total += sv;
    if (gi <= upto && sv !== undefined) {
      acc += sv;
      any = true;
    }
  });
  if (x === undefined && config.emptyCells === 'empty') return undefined;
  if (!any) return undefined;
  return config.mode === 'runningTotal'
    ? acc
    : total === 0
      ? undefined
      : acc / total;
}

/** Rank among the siblings sharing the parent and the other path. */
function rankAmongSiblings(ctx: ShowAsContext, b: BaseCell) {
  const { config } = ctx.input;
  const { x, siblings, baseNode } = b;
  if (x === undefined) return undefined;
  const vals: { key: string; v: number }[] = [];
  for (const s of siblings) {
    const sv = b.at(s.key);
    if (sv !== undefined) vals.push({ key: s.key, v: sv });
  }
  const desc = config.mode === 'rankDescending';
  const ahead = (a: number, c: number) =>
    close(a, c) ? false : desc ? a > c : a < c;
  const tie = config.tieMethod ?? 'competition';
  if (tie === 'ordinal') {
    let r = 0;
    for (const e of vals) {
      r += 1;
      if (e.key === baseNode.key) break;
    }
    return r;
  }
  if (tie === 'dense') {
    const better: number[] = [];
    for (const e of vals)
      if (ahead(e.v, x) && !better.some((c) => close(c, e.v)))
        better.push(e.v);
    return better.length + 1;
  }
  return vals.filter((e) => ahead(e.v, x)).length + 1;
}

/** Modes that compare a cell with the other members of the base field. */
export function baseFieldShowAs(
  ctx: ShowAsContext,
  x: number | undefined,
  rp: string[],
  cp: string[],
): number | undefined {
  const { axis, baseIdx, rows, cols } = ctx;
  if (axis === undefined || baseIdx < 0) return undefined;
  const own = axis === 'rows' ? rp : cp;
  if (own.length <= baseIdx) return undefined; // total across the base field
  const m = axis === 'rows' ? rows : cols;
  const baseNode = m.get(pathKey(own.slice(0, baseIdx + 1)));
  if (!baseNode) return undefined;
  const at = (key: string): number | undefined =>
    axis === 'rows'
      ? rawAt(ctx, replaceBase(ctx, rp, key), cp)
      : rawAt(ctx, rp, replaceBase(ctx, cp, key));
  const cell: BaseCell = {
    m,
    baseNode,
    siblings: siblingsOf(m, baseNode.path),
    rp,
    cp,
    x,
    at,
  };
  const mode = ctx.input.config.mode;
  if (mode === 'differenceFrom' || mode === 'percentDifferenceFrom')
    return differenceFrom(ctx, cell);
  if (mode === 'runningTotal' || mode === 'percentRunningTotal')
    return runningTotal(ctx, cell);
  return rankAmongSiblings(ctx, cell);
}
