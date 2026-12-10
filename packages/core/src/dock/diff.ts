/** Layout diffing (F24), patches (F25) and history (F26), DOCK-A01, #288. */
import type { DockNode, DockPane } from './document-area.js';
import type { DockLayout } from './layout.js';
import { allRoots, clone, findPane, getGroup, visit } from './tree.js';
import { getFloating } from './floating.js';

export interface DiffOp {
  op:
    | 'add'
    | 'remove'
    | 'move'
    | 'resize'
    | 'activate'
    | 'float'
    | 'dock'
    | 'update';
  id: string;
  from?: unknown;
  to?: unknown;
  pane?: DockPane;
}

export interface LayoutDiff {
  ops: DiffOp[];
  summary: Record<string, number>;
}

export interface DiffOptions {
  ignore?: ('sizes' | 'activation' | 'paneState')[];
  sizeTolerance?: number;
}

function panesOf(layout: DockLayout) {
  const map = new Map<
    string,
    { pane: DockPane; group: string; index: number; floating: boolean }
  >();
  const floatIds = new Set(getFloating(layout).map((w) => w.root.id));
  for (const r of allRoots(layout)) {
    visit(r, (n) =>
      n.panes?.forEach((p, index) =>
        map.set(p.id, {
          pane: p,
          group: n.id ?? '',
          index,
          floating: floatIds.has(n.id),
        }),
      ),
    );
  }
  return map;
}

export function diffLayouts(
  a: DockLayout,
  b: DockLayout,
  options: DiffOptions = {},
): LayoutDiff {
  const ignore = new Set(options.ignore ?? []);
  const tol = options.sizeTolerance ?? 0.0001;
  const ops: DiffOp[] = [];
  const pa = panesOf(a),
    pb = panesOf(b);
  for (const [id, x] of pa) {
    const y = pb.get(id);
    if (!y) {
      ops.push({
        op: 'remove',
        id,
        from: { groupId: x.group, index: x.index },
        pane: x.pane,
      });
      continue;
    }
    if (x.floating !== y.floating)
      ops.push({
        op: y.floating ? 'float' : 'dock',
        id,
        from: { groupId: x.group, index: x.index },
        to: { groupId: y.group, index: y.index },
      });
    else if (x.group !== y.group || x.index !== y.index)
      ops.push({
        op: 'move',
        id,
        from: { groupId: x.group, index: x.index },
        to: { groupId: y.group, index: y.index },
      });
    const strip = (p: DockPane) => {
      const c = { ...p };
      if (ignore.has('paneState')) delete c['paneState'];
      return JSON.stringify(c);
    };
    if (strip(x.pane) !== strip(y.pane))
      ops.push({ op: 'update', id, from: x.pane, to: y.pane });
  }
  for (const [id, y] of pb)
    if (!pa.has(id))
      ops.push({
        op: 'add',
        id,
        to: { groupId: y.group, index: y.index },
        pane: y.pane,
      });
  const nodes = (l: DockLayout) => {
    const m = new Map<string, DockNode>();
    allRoots(l).forEach((r) => visit(r, (n) => n.id && m.set(n.id, n)));
    return m;
  };
  const na = nodes(a),
    nb = nodes(b);
  for (const [id, x] of na) {
    const y = nb.get(id);
    if (!y) continue;
    if (!ignore.has('sizes') && x.type === 'split') {
      const sa = (x['sizes'] as number[]) ?? [],
        sb = (y['sizes'] as number[]) ?? [];
      if (
        sa.length !== sb.length ||
        sa.some((v, i) => Math.abs(v - (sb[i] as number)) > tol)
      )
        ops.push({ op: 'resize', id, from: sa, to: sb });
    }
    if (
      !ignore.has('activation') &&
      x.panes &&
      x.activePaneId !== y.activePaneId
    )
      ops.push({
        op: 'activate',
        id,
        from: x.activePaneId ?? null,
        to: y.activePaneId ?? null,
      });
  }
  const summary: Record<string, number> = {};
  ops.forEach((o) => {
    summary[o.op] = (summary[o.op] ?? 0) + 1;
  });
  return { ops, summary };
}

export function invertPatch(ops: DiffOp[]): DiffOp[] {
  const flip: Record<string, DiffOp['op']> = {
    add: 'remove',
    remove: 'add',
    float: 'dock',
    dock: 'float',
  };
  return [...ops]
    .reverse()
    .map((o) => ({ ...o, op: flip[o.op] ?? o.op, from: o.to, to: o.from }));
}

export interface PatchResult {
  layout: DockLayout;
  applied: DiffOp[];
  conflicts: DiffOp[];
}

export function applyLayoutPatch(
  layout: DockLayout,
  ops: DiffOp[],
  options: { conflict?: 'abort' | 'skip' | 'force' } = {},
): PatchResult {
  const mode = options.conflict ?? 'abort';
  let cur = clone(layout);
  const applied: DiffOp[] = [],
    conflicts: DiffOp[] = [];
  const attempt = (o: DiffOp): boolean => {
    const next = clone(cur);
    const target = (id: string) => getGroup(next, id);
    if (o.op === 'resize') {
      const n = target(o.id);
      if (!n) return false;
      if (
        mode !== 'force' &&
        JSON.stringify(n['sizes']) !== JSON.stringify(o.from)
      )
        return false;
      n['sizes'] = o.to;
    } else if (o.op === 'activate') {
      const n = target(o.id);
      if (!n) return false;
      if (mode !== 'force' && (n.activePaneId ?? null) !== o.from) return false;
      n.activePaneId = o.to as string | null;
    } else if (o.op === 'update') {
      const hit = findPane(next, o.id);
      if (!hit) return false;
      if (
        mode !== 'force' &&
        JSON.stringify(hit.pane) !== JSON.stringify(o.from)
      )
        return false;
      Object.keys(hit.pane).forEach((k) => delete hit.pane[k]);
      Object.assign(hit.pane, o.to);
    } else if (o.op === 'remove') {
      const hit = findPane(next, o.id);
      if (!hit) return false;
      hit.group.panes = hit.group.panes?.filter((p) => p.id !== o.id);
      if (hit.group.activePaneId === o.id)
        hit.group.activePaneId = hit.group.panes?.[0]?.id ?? null;
    } else if (
      o.op === 'add' ||
      o.op === 'move' ||
      o.op === 'dock' ||
      o.op === 'float'
    ) {
      const dest = o.to as { groupId: string; index: number };
      const g = target(dest.groupId);
      if (!g?.panes) return false;
      let pane = o.pane;
      if (o.op !== 'add') {
        const hit = findPane(next, o.id);
        if (!hit) return false;
        pane = hit.pane;
        hit.group.panes = hit.group.panes?.filter((p) => p.id !== o.id);
        if (hit.group.activePaneId === o.id)
          hit.group.activePaneId = hit.group.panes?.[0]?.id ?? null;
      }
      if (!pane) return false;
      g.panes.splice(Math.min(dest.index, g.panes.length), 0, pane);
      g.activePaneId ??= pane.id;
    }
    cur = next;
    return true;
  };
  for (const o of ops) {
    if (attempt(o)) applied.push(o);
    else {
      conflicts.push(o);
      if (mode === 'abort')
        return { layout: clone(layout), applied: [], conflicts };
    }
  }
  return { layout: cur, applied, conflicts };
}

export function createLayoutHistory(
  initial: DockLayout,
  options: { limit?: number; coalesceMs?: number; now?: () => number } = {},
) {
  const limit = options.limit ?? 100;
  const now = options.now ?? Date.now;
  let past: DockLayout[] = [],
    future: DockLayout[] = [],
    present = clone(initial),
    lastAt = -Infinity,
    lastReason = '';
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((fn) => fn());
  return {
    record(layout: DockLayout, reason = 'change'): void {
      const t = now();
      const merge =
        options.coalesceMs !== undefined &&
        reason === lastReason &&
        t - lastAt <= options.coalesceMs;
      if (!merge) {
        past.push(present);
        if (past.length > limit) past = past.slice(-limit);
      }
      present = clone(layout);
      future = [];
      lastAt = t;
      lastReason = reason;
      notify();
    },
    undo(): DockLayout | undefined {
      const p = past.pop();
      if (!p) return undefined;
      future.push(present);
      present = p;
      lastReason = '';
      notify();
      return clone(present);
    },
    redo(): DockLayout | undefined {
      const f = future.pop();
      if (!f) return undefined;
      past.push(present);
      present = f;
      lastReason = '';
      notify();
      return clone(present);
    },
    canUndo: () => past.length > 0,
    canRedo: () => future.length > 0,
    clearHistory(): void {
      past = [];
      future = [];
      notify();
    },
    current: () => clone(present),
    onChange(fn: () => void): () => void {
      listeners.add(fn);
      return () => void listeners.delete(fn);
    },
  };
}
