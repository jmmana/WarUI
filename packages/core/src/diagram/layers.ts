import type { DiagramNode } from './model.js';

export const DEFAULT_DIAGRAM_LAYER = 'default';

export interface DiagramLayer {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
  /** 0 to 1. */
  opacity: number;
}

export type DiagramArrange = 'forward' | 'backward' | 'front' | 'back';

export function createDiagramLayer(id: string, name = id): DiagramLayer {
  return { id, name, visible: true, locked: false, opacity: 1 };
}

/** The layers of a diagram; the default layer is always first and cannot be removed (A11-F01). */
export function normalizeDiagramLayers(layers: readonly Partial<DiagramLayer>[] | undefined): DiagramLayer[] {
  const out: DiagramLayer[] = [];
  const seen = new Set<string>();
  for (const l of layers ?? []) {
    if (!l.id || seen.has(l.id)) continue;
    seen.add(l.id);
    out.push({
      id: l.id,
      name: l.name ?? l.id,
      visible: l.visible !== false,
      locked: l.locked === true,
      opacity: Number.isFinite(l.opacity) ? Math.min(1, Math.max(0, l.opacity as number)) : 1,
    });
  }
  if (!seen.has(DEFAULT_DIAGRAM_LAYER)) out.unshift(createDiagramLayer(DEFAULT_DIAGRAM_LAYER, 'Default'));
  return out;
}

/** Layer id of a node; unknown or missing layers fall back to the default layer. */
export function diagramNodeLayer(node: Pick<DiagramNode, 'data'>, layers: readonly DiagramLayer[]): string {
  const id = node.data?.layer;
  return typeof id === 'string' && layers.some((l) => l.id === id) ? id : DEFAULT_DIAGRAM_LAYER;
}

export function addDiagramLayer(layers: readonly DiagramLayer[], id: string, name?: string): DiagramLayer[] {
  if (!id.trim()) throw new Error('Layer id cannot be empty.');
  if (layers.some((l) => l.id === id)) throw new Error(`Layer ${id} already exists.`);
  return [...layers, createDiagramLayer(id, name)];
}

export function renameDiagramLayer(layers: readonly DiagramLayer[], id: string, name: string): DiagramLayer[] {
  return layers.map((l) => (l.id === id ? { ...l, name } : l));
}

export function updateDiagramLayer(layers: readonly DiagramLayer[], id: string, patch: Partial<Omit<DiagramLayer, 'id'>>): DiagramLayer[] {
  return layers.map((l) =>
    l.id === id
      ? { ...l, ...patch, opacity: patch.opacity === undefined ? l.opacity : Math.min(1, Math.max(0, patch.opacity)) }
      : l,
  );
}

export function removeDiagramLayer(layers: readonly DiagramLayer[], id: string): DiagramLayer[] {
  if (id === DEFAULT_DIAGRAM_LAYER) throw new Error('The default layer cannot be removed.');
  return layers.filter((l) => l.id !== id);
}

/** Moves a layer to a new index in the stack (A11-F08). */
export function reorderDiagramLayer(layers: readonly DiagramLayer[], id: string, index: number): DiagramLayer[] {
  const from = layers.findIndex((l) => l.id === id);
  if (from < 0) return [...layers];
  const next = [...layers];
  const [layer] = next.splice(from, 1);
  next.splice(Math.max(0, Math.min(next.length, index)), 0, layer!);
  return next;
}

export function isDiagramNodeVisible(node: Pick<DiagramNode, 'data'>, layers: readonly DiagramLayer[]): boolean {
  if (node.data?.hidden === true) return false;
  return layers.find((l) => l.id === diagramNodeLayer(node, layers))?.visible !== false;
}

/** Per-element lock or locked layer (A11-F04, F13). */
export function isDiagramNodeLocked(node: Pick<DiagramNode, 'data'>, layers: readonly DiagramLayer[]): boolean {
  if (node.data?.locked === true) return true;
  return layers.find((l) => l.id === diagramNodeLayer(node, layers))?.locked === true;
}

export function diagramNodeOpacity(node: Pick<DiagramNode, 'data'>, layers: readonly DiagramLayer[]): number {
  return layers.find((l) => l.id === diagramNodeLayer(node, layers))?.opacity ?? 1;
}

/** Draw order: layer stack first, then the array order inside a layer. Stable. */
export function sortDiagramNodesByLayer<T extends Pick<DiagramNode, 'data'>>(nodes: readonly T[], layers: readonly DiagramLayer[]): T[] {
  const rank = new Map(layers.map((l, i) => [l.id, i]));
  return nodes
    .map((n, i) => ({ n, i, r: rank.get(diagramNodeLayer(n, layers)) ?? 0 }))
    .sort((a, b) => a.r - b.r || a.i - b.i)
    .map((e) => e.n);
}

/**
 * New order of `order` after moving `ids` (A11-F09 to F11, F20). Moves keep the
 * relative order of the moved items. With `scope`, only items sharing the same
 * scope key compete for position (z-order inside a container).
 */
export function arrangeDiagramOrder(
  order: readonly string[],
  ids: readonly string[],
  action: DiagramArrange,
  scope?: (id: string) => string | undefined,
): string[] {
  const picked = new Set(ids.filter((id) => order.includes(id)));
  if (!picked.size) return [...order];
  const keys = new Set([...picked].map((id) => scope?.(id)));
  const out = [...order];
  for (const key of keys) {
    const slots = out.map((id, i) => ({ id, i })).filter((e) => (scope ? scope(e.id) === key : true));
    const seq = slots.map((e) => e.id);
    const moving = seq.filter((id) => picked.has(id));
    let next: string[];
    if (action === 'front') next = [...seq.filter((id) => !picked.has(id)), ...moving];
    else if (action === 'back') next = [...moving, ...seq.filter((id) => !picked.has(id))];
    else {
      next = [...seq];
      const order2 = action === 'forward' ? [...seq.keys()].reverse() : [...seq.keys()];
      for (const i of order2) {
        const j = action === 'forward' ? i + 1 : i - 1;
        if (!picked.has(next[i]!) || j < 0 || j >= next.length || picked.has(next[j]!)) continue;
        [next[i], next[j]] = [next[j]!, next[i]!];
      }
    }
    slots.forEach((e, k) => (out[e.i] = next[k]!));
  }
  return out;
}

/** Layers as they are written into a saved document (A11-F22). */
export function diagramLayersToJson(layers: readonly DiagramLayer[]): DiagramLayer[] {
  return layers.map((l) => ({ ...l }));
}
