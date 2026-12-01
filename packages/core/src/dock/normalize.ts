/**
 * Normalization and auto-repair (DOCK-A01-F16, issue #288).
 *
 * Framework-free and DOM-free. `normalizeLayoutStructure` turns a valid but
 * untidy layout tree into canonical form without mutating the input. It is
 * named differently from `normalizeLayout` in `layout.ts`, which is the
 * load-time validator of the model and keeps its own signature.
 *
 * Structural rules (each can be switched off through `options.rules`):
 * - `remove-empty-container`: empty splits and empty tab groups are removed.
 *   Document areas are always kept. An empty root is replaced by an empty tab
 *   group that keeps the root id.
 * - `collapse-single-child-split`: a split with one child is replaced by it.
 * - `merge-nested-split`: a child split with the same orientation as its
 *   parent is merged into it. Sizes are multiplied, so the effective
 *   rendered sizes are preserved exactly (the 0.5px budget is not consumed).
 *   Unknown properties of the merged child split are not carried over.
 * - `fix-sizes`: sizes that are missing, of the wrong length, non-positive or
 *   not summing to 1 are repaired. No minimum clamping is applied, which keeps
 *   the operation idempotent.
 *
 * Repairs (only with `autoRepair: true`, reported through `onRepairs`):
 * - `repair-orientation`: invalid orientation becomes "horizontal".
 * - `repair-duplicate-pane`: later duplicates of a pane id inside a group are
 *   dropped.
 * - `repair-active-pane`: an `activePaneId` that is not in its group becomes
 *   the first pane, or null for an empty group.
 * Not repairable (throws DockLayoutError): nodes without a string `type` and
 * panes without a string `id`.
 *
 * A pane may remember where it was docked in `lastDockedId`. When that node is
 * removed, merged or collapsed, the memory is redirected to the nearest
 * surviving ancestor (`redirect-last-docked`).
 */
import {
  DockLayoutError,
  type DockNode,
  type DockPane,
} from './document-area.js';
import { SIZE_TOLERANCE, type DockLayout } from './layout.js';

export const normalizationRules = [
  'remove-empty-container',
  'collapse-single-child-split',
  'merge-nested-split',
  'fix-sizes',
] as const;

export type NormalizationRule = (typeof normalizationRules)[number];

export type RepairRule =
  | 'repair-orientation'
  | 'repair-duplicate-pane'
  | 'repair-active-pane';

export type NormalizationCode =
  | NormalizationRule
  | RepairRule
  | 'redirect-last-docked';

export interface NormalizationChange {
  rule: NormalizationCode;
  /** Ids of the affected nodes (or panes); nodes without id use their path. */
  nodeIds: string[];
  message: string;
}

export interface NormalizeOptions {
  /** All rules are enabled unless set to false. */
  rules?: Partial<Record<NormalizationRule, boolean>>;
  /** Also repair recoverable errors. Default: false. */
  autoRepair?: boolean;
  /** Called once with the repairs, if any were made. */
  onRepairs?: (repairs: NormalizationChange[]) => void;
}

export interface NormalizationResult {
  layout: DockLayout;
  changes: NormalizationChange[];
}

interface Context {
  rules: Record<NormalizationRule, boolean>;
  repair: boolean;
  changes: NormalizationChange[];
  removed: Set<string>;
  parentOf: Map<string, string | undefined>;
}

interface Entry {
  node: DockNode;
  size: number;
}

const repairCodes: readonly NormalizationCode[] = [
  'repair-orientation',
  'repair-duplicate-pane',
  'repair-active-pane',
];

function isOrientation(value: unknown): value is 'horizontal' | 'vertical' {
  return value === 'horizontal' || value === 'vertical';
}

function validSizes(value: unknown, count: number): value is number[] {
  return (
    Array.isArray(value) &&
    value.length === count &&
    count > 0 &&
    value.every((v) => typeof v === 'number' && Number.isFinite(v) && v > 0)
  );
}

const sumOf = (values: readonly number[]): number =>
  values.reduce((a, b) => a + b, 0);

const equal = (count: number): number[] =>
  Array.from({ length: count }, () => 1 / count);

/** Sizes as fractions summing to 1; invalid input becomes equal shares. */
function effective(value: unknown, count: number): number[] {
  if (!validSizes(value, count)) return equal(count);
  const total = sumOf(value);
  return value.map((v) => v / total);
}

function note(
  ctx: Context,
  rule: NormalizationCode,
  nodeIds: string[],
  message: string,
): void {
  ctx.changes.push({ rule, nodeIds, message });
}

function drop(ctx: Context, node: DockNode): void {
  if (node.id !== undefined) ctx.removed.add(node.id);
}

function normalizePanes(
  node: DockNode,
  out: DockNode,
  id: string,
  ctx: Context,
): void {
  const seen = new Set<string>();
  const kept: DockPane[] = [];
  const duplicates: string[] = [];
  for (const pane of node.panes ?? []) {
    if (
      typeof pane !== 'object' ||
      pane === null ||
      typeof pane.id !== 'string'
    ) {
      throw new DockLayoutError('Every pane needs a string "id".');
    }
    if (seen.has(pane.id)) {
      duplicates.push(pane.id);
      continue;
    }
    seen.add(pane.id);
    kept.push(pane);
  }
  if (!ctx.repair) return;
  if (duplicates.length > 0) {
    out.panes = kept;
    note(
      ctx,
      'repair-duplicate-pane',
      [id, ...duplicates],
      'Removed duplicate panes from the group.',
    );
  }
  const wanted = node.activePaneId;
  const expected =
    kept.length === 0
      ? null
      : typeof wanted === 'string' && seen.has(wanted)
        ? wanted
        : (kept[0]?.id ?? null);
  if (wanted !== expected) {
    out.activePaneId = expected;
    note(
      ctx,
      'repair-active-pane',
      [id],
      expected === null
        ? 'Empty group: activePaneId set to null.'
        : `activePaneId is not in the group; activating "${expected}".`,
    );
  }
}

function normSplit(
  node: DockNode,
  out: DockNode,
  path: string,
  id: string,
  below: string | undefined,
  ctx: Context,
): DockNode | undefined {
  const kids: unknown[] = Array.isArray(node.children) ? node.children : [];
  let orientation = node.orientation;
  if (ctx.repair && !isOrientation(orientation)) {
    orientation = 'horizontal';
    out.orientation = orientation;
    note(ctx, 'repair-orientation', [id], 'Invalid orientation; using "horizontal".');
  }
  const rawValid = validSizes(node.sizes, kids.length);
  const raw = rawValid ? (node.sizes as number[]) : equal(kids.length);
  const entries: Entry[] = [];
  let changed = false;

  for (let i = 0; i < kids.length; i++) {
    const child = norm(kids[i], `${path}/${i}`, below, false, ctx);
    const size = raw[i] ?? 0;
    if (!child) {
      changed = true;
      continue;
    }
    if (
      ctx.rules['merge-nested-split'] &&
      child.type === 'split' &&
      isOrientation(orientation) &&
      child.orientation === orientation &&
      Array.isArray(child.children) &&
      child.children.length > 0
    ) {
      const inner = effective(child.sizes, child.children.length);
      child.children.forEach((grand, j) =>
        entries.push({ node: grand, size: size * (inner[j] ?? 0) }),
      );
      drop(ctx, child);
      note(
        ctx,
        'merge-nested-split',
        [child.id ?? `${path}/${i}`, id],
        'Merged a nested split with the same orientation into its parent.',
      );
      changed = true;
      continue;
    }
    entries.push({ node: child, size });
  }

  if (entries.length === 0) {
    if (!ctx.rules['remove-empty-container']) return out;
    drop(ctx, node);
    note(
      ctx,
      'remove-empty-container',
      [id],
      path === 'root'
        ? 'Root became empty; replaced by an empty tab group.'
        : 'Removed an empty split.',
    );
    return undefined;
  }

  const only = entries[0]?.node;
  if (entries.length === 1 && only && ctx.rules['collapse-single-child-split']) {
    drop(ctx, node);
    note(
      ctx,
      'collapse-single-child-split',
      [id, only.id ?? `${path}/0`],
      'Replaced a single-child split by its child.',
    );
    return only;
  }

  out.children = entries.map((e) => e.node);
  if (changed) {
    out.sizes = effective(
      entries.map((e) => e.size),
      entries.length,
    );
  } else if (ctx.rules['fix-sizes']) {
    if (!rawValid) {
      out.sizes = equal(entries.length);
      note(ctx, 'fix-sizes', [id], 'Missing or invalid sizes; using equal distribution.');
    } else if (Math.abs(sumOf(raw) - 1) > SIZE_TOLERANCE) {
      out.sizes = effective(raw, raw.length);
      note(ctx, 'fix-sizes', [id], 'Sizes rescaled to sum to 1.');
    }
  }
  return out;
}

function norm(
  input: unknown,
  path: string,
  ancestor: string | undefined,
  isRoot: boolean,
  ctx: Context,
): DockNode | undefined {
  if (
    typeof input !== 'object' ||
    input === null ||
    typeof (input as DockNode).type !== 'string'
  ) {
    throw new DockLayoutError('Every layout node needs a string "type".');
  }
  const node = input as DockNode;
  const id = node.id ?? path;
  const below = node.id ?? ancestor;
  if (node.id !== undefined) ctx.parentOf.set(node.id, ancestor);
  const out: DockNode = { ...node };

  if (Array.isArray(node.panes)) normalizePanes(node, out, id, ctx);

  if (
    node.type === 'tabs' &&
    !isRoot &&
    ctx.rules['remove-empty-container'] &&
    (!Array.isArray(out.panes) || out.panes.length === 0)
  ) {
    drop(ctx, node);
    note(ctx, 'remove-empty-container', [id], 'Removed an empty tab group.');
    return undefined;
  }

  if (node.type === 'split') return normSplit(node, out, path, id, below, ctx);

  if (Array.isArray(node.children)) {
    out.children = node.children
      .map((child, i) => norm(child, `${path}/${i}`, below, false, ctx))
      .filter((child): child is DockNode => child !== undefined);
  }
  return out;
}

function aliveIds(node: DockNode, into: Set<string>): Set<string> {
  if (node.id !== undefined) into.add(node.id);
  node.children?.forEach((child) => aliveIds(child, into));
  return into;
}

function redirect(
  node: DockNode,
  ctx: Context,
  alive: Set<string>,
  rootId: string | undefined,
): DockNode {
  let out = node;
  if (Array.isArray(node.panes)) {
    let touched = false;
    const panes = node.panes.map((pane) => {
      const old = pane.lastDockedId;
      if (typeof old !== 'string' || !ctx.removed.has(old) || alive.has(old)) {
        return pane;
      }
      const guard = new Set<string>();
      let target = ctx.parentOf.get(old);
      while (target !== undefined && !alive.has(target) && !guard.has(target)) {
        guard.add(target);
        target = ctx.parentOf.get(target);
      }
      if (target !== undefined && !alive.has(target)) target = undefined;
      target ??= rootId;
      const next: DockPane = { ...pane };
      if (target === undefined) delete next.lastDockedId;
      else next.lastDockedId = target;
      touched = true;
      note(
        ctx,
        'redirect-last-docked',
        target === undefined ? [pane.id] : [pane.id, target],
        `Last-docked container "${old}" was removed; memory redirected.`,
      );
      return next;
    });
    if (touched) out = { ...node, panes };
  }
  if (Array.isArray(node.children)) {
    out = {
      ...out,
      children: node.children.map((child) => redirect(child, ctx, alive, rootId)),
    };
  }
  return out;
}

/** Returns the canonical form of a layout and the list of changes made. */
export function normalizeLayoutStructure(
  snapshot: DockLayout,
  options: NormalizeOptions = {},
): NormalizationResult {
  if (
    typeof snapshot !== 'object' ||
    snapshot === null ||
    typeof snapshot.root !== 'object' ||
    snapshot.root === null
  ) {
    throw new DockLayoutError('A layout needs a root node.');
  }
  const rules = Object.fromEntries(
    normalizationRules.map((rule) => [rule, options.rules?.[rule] ?? true]),
  ) as Record<NormalizationRule, boolean>;
  const ctx: Context = {
    rules,
    repair: options.autoRepair ?? false,
    changes: [],
    removed: new Set(),
    parentOf: new Map(),
  };

  const result = norm(snapshot.root, 'root', undefined, true, ctx);
  let root: DockNode = result ?? {
    type: 'tabs',
    ...(snapshot.root.id !== undefined ? { id: snapshot.root.id } : {}),
    panes: [],
    activePaneId: null,
  };
  if (ctx.removed.size > 0) {
    root = redirect(root, ctx, aliveIds(root, new Set()), root.id);
  }

  const repairs = ctx.changes.filter((c) => repairCodes.includes(c.rule));
  if (repairs.length > 0) options.onRepairs?.(repairs);
  return { layout: { ...snapshot, root }, changes: ctx.changes };
}