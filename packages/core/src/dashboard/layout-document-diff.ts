import type { PanelRecord } from './layout-document-serialize.js';

export interface LayoutDiff {
  added: string[];
  removed: string[];
  moved: { id: string; from: { x: number; y: number }; to: { x: number; y: number } }[];
  resized: { id: string; from: { w: number; h: number }; to: { w: number; h: number } }[];
}


/** Deterministic diff, operations ordered by id (F26). */
export function diffLayouts(a: readonly PanelRecord[], b: readonly PanelRecord[]): LayoutDiff {
  const byId = (l: readonly PanelRecord[]) => new Map(l.map((p) => [p.id, p]));
  const am = byId(a);
  const bm = byId(b);
  const ids = [...new Set([...am.keys(), ...bm.keys()])].sort();
  const diff: LayoutDiff = { added: [], removed: [], moved: [], resized: [] };
  for (const id of ids) {
    const p = am.get(id);
    const q = bm.get(id);
    if (!p && q) diff.added.push(id);
    else if (p && !q) diff.removed.push(id);
    else if (p && q) {
      if (p.x !== q.x || p.y !== q.y) diff.moved.push({ id, from: { x: p.x, y: p.y }, to: { x: q.x, y: q.y } });
      if (p.w !== q.w || p.h !== q.h) diff.resized.push({ id, from: { w: p.w, h: p.h }, to: { w: q.w, h: q.h } });
    }
  }
  return diff;
}


export const isEmptyDiff = (d: LayoutDiff): boolean =>
  d.added.length + d.removed.length + d.moved.length + d.resized.length === 0;


/** Plain-language summary; `messages` can override each template for localization. */
export function summarizeDiff(
  d: LayoutDiff,
  messages: Partial<Record<'none' | 'added' | 'removed' | 'moved' | 'resized', (ids: string) => string>> = {},
): string[] {
  if (isEmptyDiff(d)) return [messages.none?.('') ?? 'No changes'];
  const out: string[] = [];
  if (d.added.length) out.push(messages.added?.(d.added.join(', ')) ?? `Added: ${d.added.join(', ')}`);
  if (d.removed.length) out.push(messages.removed?.(d.removed.join(', ')) ?? `Removed: ${d.removed.join(', ')}`);
  for (const m of d.moved) out.push(messages.moved?.(m.id) ?? `${m.id} moved from (${m.from.x}, ${m.from.y}) to (${m.to.x}, ${m.to.y})`);
  for (const r of d.resized) out.push(messages.resized?.(r.id) ?? `${r.id} resized from ${r.from.w}x${r.from.h} to ${r.to.w}x${r.to.h}`);
  return out;
}


/** Structural equality of two panel lists, independent of order (F11). */
export function sameLayout(a: readonly PanelRecord[], b: readonly PanelRecord[]): boolean {
  const norm = (l: readonly PanelRecord[]) => JSON.stringify([...l].sort((p, q) => (p.id < q.id ? -1 : 1)).map((p) => [p.id, p.x, p.y, p.w, p.h, p.static ?? false]));
  return norm(a) === norm(b);
}


/** Dirty tracking against a baseline. `change` fires only on transitions (F11). */
export function createDirtyTracker(baseline: readonly PanelRecord[], onChange?: (dirty: boolean) => void) {
  let base = baseline.map((p) => ({ ...p }));
  let dirty = false;
  return {
    update(current: readonly PanelRecord[]): boolean {
      const next = !sameLayout(base, current);
      if (next !== dirty) {
        dirty = next;
        onChange?.(dirty);
      }
      return dirty;
    },
    markClean(current: readonly PanelRecord[]): void {
      base = current.map((p) => ({ ...p }));
      if (dirty) {
        dirty = false;
        onChange?.(false);
      }
    },
    isDirty: () => dirty,
  };
}
