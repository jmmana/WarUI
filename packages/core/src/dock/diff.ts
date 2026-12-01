/**
 * Layout diffing (DOCK-A01-F24, issue #288).
 *
 * Framework-free and DOM-free. Both layouts are normalized first (an invalid
 * layout throws `DockLayoutError`). Panes are matched by id, groups and
 * containers by node id (unnamed nodes by their path, `@0.1`).
 *
 * Op taxonomy:
 * - `add` / `remove`: a pane exists on one side only (`to` / `from` are
 *   `{ groupId, index }`);
 * - `move`: a pane changed group, or was reordered inside its group. For a
 *   reorder only the panes outside the longest unchanged run are reported;
 * - `float` / `dock`: a pane moved into / out of a floating window. A group
 *   is floating when it or an ancestor has `type: 'floating'`. Float and dock
 *   replace `move` for that pane;
 * - `resize`: a split's sizes changed beyond `sizeTolerance`;
 * - `activate`: a group's active pane changed between two panes that stay in
 *   that group. Activation implied by panes arriving or leaving is not
 *   reported separately;
 * - `update`: pane properties changed, or a container's orientation or child
 *   list changed (a restructuring such as a split becoming nested).
 *
 * A pane that is moved and whose split is resized yields two ops (the ops
 * concern different entities). Ops are sorted by op type
 * (add, remove, move, float, dock, resize, activate, update) and then by id.
 */
import { canonicalStringify } from './canonical.js';
import type { DockNode, DockPane } from './document-area.js';
import { normalizeLayout, SIZE_TOLERANCE, type DockLayout } from './layout.js';

export type DiffOpType =
  | 'add'
  | 'remove'
  | 'move'
  | 'resize'
  | 'activate'
  | 'float'
  | 'dock'
  | 'update';

/** Op types in their deterministic output order. */
export const diffOpTypes: readonly DiffOpType[] = [
  'add',
  'remove',
  'move',
  'float',
  'dock',
  'resize',
  'activate',
  'update',
];

export type DiffIgnore = 'sizes' | 'activation' | 'paneState';

export interface DiffOp {
  op: DiffOpType;
  /** Pane id, or the id (or path key) of the group or container. */
  id: string;
  from?: unknown;
  to?: unknown;
}

export type LayoutDiffSummary = Record<DiffOpType, number> & { total: number };

export interface LayoutDiff {
  ops: DiffOp[];
  summary: LayoutDiffSummary;
}

export interface DiffLayoutsOptions {
  /** Categories of change to leave out. */
  ignore?: readonly DiffIgnore[];
  /** Largest size difference treated as equal. Default: SIZE_TOLERANCE. */
  sizeTolerance?: number;
}

interface PaneLoc {
  pane: DockPane;
  groupKey: string;
  index: number;
  floating: boolean;
}

interface Container {
  node: DockNode;
  childKeys: string[];
}

interface LayoutIndex {
  panes: Map<string, PaneLoc>;
  groups: Map<string, DockNode>;
  containers: Map<string, Container>;
}

function keyOf(node: DockNode, path: readonly number[]): string {
  return node.id ?? `@${path.join('.')}`;
}

function indexNode(
  node: DockNode,
  path: readonly number[],
  floating: boolean,
  out: LayoutIndex,
): void {
  const key = keyOf(node, path);
  const isFloating = floating || node.type === 'floating';
  if (Array.isArray(node.panes)) {
    out.groups.set(key, node);
    node.panes.forEach((pane, index) => {
      if (!out.panes.has(pane.id)) {
        out.panes.set(pane.id, { pane, groupKey: key, index, floating: isFloating });
      }
    });
  }
  if (Array.isArray(node.children)) {
    out.containers.set(key, {
      node,
      childKeys: node.children.map((child, i) => keyOf(child, [...path, i])),
    });
    node.children.forEach((child, i) =>
      indexNode(child, [...path, i], isFloating, out),
    );
  }
}

function buildIndex(layout: DockLayout): LayoutIndex {
  const out: LayoutIndex = {
    panes: new Map(),
    groups: new Map(),
    containers: new Map(),
  };
  indexNode(normalizeLayout(layout).layout.root, [], false, out);
  return out;
}

/** Returns the positions in `seq` that form a longest increasing subsequence. */
function longestIncreasing(seq: readonly number[]): Set<number> {
  const length: number[] = [];
  const previous: number[] = [];
  let best = -1;
  let bestLength = 0;
  for (let i = 0; i < seq.length; i++) {
    length[i] = 1;
    previous[i] = -1;
    for (let j = 0; j < i; j++) {
      if (
        (seq[j] ?? 0) < (seq[i] ?? 0) &&
        (length[j] ?? 0) + 1 > (length[i] ?? 0)
      ) {
        length[i] = (length[j] ?? 0) + 1;
        previous[i] = j;
      }
    }
    if ((length[i] ?? 0) > bestLength) {
      bestLength = length[i] ?? 0;
      best = i;
    }
  }
  const keep = new Set<number>();
  for (let i = best; i >= 0; i = previous[i] ?? -1) keep.add(i);
  return keep;
}

const where = (loc: PaneLoc) => ({ groupId: loc.groupKey, index: loc.index });

/** Computes a structured, ID-aware, deterministic diff of two layouts. */
export function diffLayouts(
  a: DockLayout,
  b: DockLayout,
  options: DiffLayoutsOptions = {},
): LayoutDiff {
  const ignore = new Set<DiffIgnore>(options.ignore ?? []);
  const tolerance = options.sizeTolerance ?? SIZE_TOLERANCE;
  const before = buildIndex(a);
  const after = buildIndex(b);
  const ops: DiffOp[] = [];

  for (const [id, from] of before.panes) {
    const to = after.panes.get(id);
    if (!to) {
      ops.push({ op: 'remove', id, from: where(from) });
      continue;
    }
    if (from.floating !== to.floating) {
      ops.push({
        op: to.floating ? 'float' : 'dock',
        id,
        from: where(from),
        to: where(to),
      });
    } else if (from.groupKey !== to.groupKey) {
      ops.push({ op: 'move', id, from: where(from), to: where(to) });
    }
    if (
      !ignore.has('paneState') &&
      canonicalStringify(from.pane) !== canonicalStringify(to.pane)
    ) {
      ops.push({ op: 'update', id, from: from.pane, to: to.pane });
    }
  }
  for (const [id, to] of after.panes) {
    if (!before.panes.has(id)) ops.push({ op: 'add', id, to: where(to) });
  }

  for (const [key, group] of before.groups) {
    const next = after.groups.get(key);
    if (!next) continue;
    const stable = new Set<string>();
    for (const pane of group.panes ?? []) {
      const from = before.panes.get(pane.id);
      const to = after.panes.get(pane.id);
      if (
        from?.groupKey === key &&
        to?.groupKey === key &&
        from.floating === to.floating
      ) {
        stable.add(pane.id);
      }
    }
    const orderA = (group.panes ?? []).map((p) => p.id).filter((id) => stable.has(id));
    const orderB = (next.panes ?? []).map((p) => p.id).filter((id) => stable.has(id));
    const keep = longestIncreasing(orderA.map((id) => orderB.indexOf(id)));
    orderA.forEach((id, position) => {
      if (keep.has(position)) return;
      const from = before.panes.get(id);
      const to = after.panes.get(id);
      if (from && to) {
        ops.push({ op: 'move', id, from: where(from), to: where(to) });
      }
    });
    if (!ignore.has('activation')) {
      const from = group.activePaneId ?? null;
      const to = next.activePaneId ?? null;
      if (
        from !== to &&
        from !== null &&
        to !== null &&
        stable.has(from) &&
        stable.has(to)
      ) {
        ops.push({ op: 'activate', id: key, from, to });
      }
    }
  }

  for (const [key, left] of before.containers) {
    const right = after.containers.get(key);
    if (!right) continue;
    const sameChildren =
      JSON.stringify(left.childKeys) === JSON.stringify(right.childKeys);
    const orientationA = left.node.orientation;
    const orientationB = right.node.orientation;
    if (!sameChildren || orientationA !== orientationB) {
      ops.push({
        op: 'update',
        id: key,
        from: { orientation: orientationA, children: left.childKeys },
        to: { orientation: orientationB, children: right.childKeys },
      });
    }
    if (
      !ignore.has('sizes') &&
      sameChildren &&
      left.node.type === 'split' &&
      right.node.type === 'split'
    ) {
      const sizesA = (left.node.sizes as number[] | undefined) ?? [];
      const sizesB = (right.node.sizes as number[] | undefined) ?? [];
      const changed =
        sizesA.length !== sizesB.length ||
        sizesA.some((v, i) => Math.abs(v - (sizesB[i] ?? 0)) > tolerance);
      if (changed) ops.push({ op: 'resize', id: key, from: sizesA, to: sizesB });
    }
  }

  const rank = new Map(diffOpTypes.map((type, i) => [type, i]));
  ops.sort(
    (x, y) =>
      (rank.get(x.op) ?? 0) - (rank.get(y.op) ?? 0) ||
      (x.id < y.id ? -1 : x.id > y.id ? 1 : 0),
  );

  const summary: LayoutDiffSummary = {
    total: ops.length,
    add: 0,
    remove: 0,
    move: 0,
    resize: 0,
    activate: 0,
    float: 0,
    dock: 0,
    update: 0,
  };
  for (const op of ops) summary[op.op] += 1;
  return { ops, summary };
}