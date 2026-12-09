import type { DiagramConnector, DiagramNode, DiagramRect } from './model.js';

/** Uniform-grid spatial index over rectangles, keyed by id. */
export class DiagramSpatialIndex {
  private readonly cells = new Map<string, string[]>();
  private readonly rects = new Map<string, DiagramRect>();

  constructor(private readonly cellSize = 512) {}

  get size(): number {
    return this.rects.size;
  }

  insert(id: string, rect: DiagramRect): void {
    this.rects.set(id, rect);
    const { x0, x1, y0, y1 } = this.span(rect);
    for (let cx = x0; cx <= x1; cx += 1)
      for (let cy = y0; cy <= y1; cy += 1) {
        const key = `${cx},${cy}`;
        const cell = this.cells.get(key);
        if (cell) cell.push(id);
        else this.cells.set(key, [id]);
      }
  }

  /** Ids of the rectangles that intersect `area`, in insertion-independent order. */
  query(area: DiagramRect): string[] {
    const { x0, x1, y0, y1 } = this.span(area);
    const seen = new Set<string>();
    for (let cx = x0; cx <= x1; cx += 1)
      for (let cy = y0; cy <= y1; cy += 1)
        for (const id of this.cells.get(`${cx},${cy}`) ?? []) {
          if (seen.has(id)) continue;
          const r = this.rects.get(id)!;
          if (
            r.x <= area.x + area.width &&
            r.x + r.width >= area.x &&
            r.y <= area.y + area.height &&
            r.y + r.height >= area.y
          )
            seen.add(id);
        }
    return [...seen];
  }

  private span(rect: DiagramRect) {
    const s = this.cellSize;
    return {
      x0: Math.floor(rect.x / s),
      x1: Math.floor((rect.x + rect.width) / s),
      y0: Math.floor(rect.y / s),
      y1: Math.floor((rect.y + rect.height) / s),
    };
  }
}

/** Bounding box of a connector: its endpoint nodes and waypoints, padded. */
export function getDiagramConnectorBounds(
  connector: DiagramConnector,
  nodes: ReadonlyMap<string, DiagramRect>,
  pad = 48,
): DiagramRect | undefined {
  const a = nodes.get(connector.source.nodeId);
  const b = nodes.get(connector.target.nodeId);
  if (!a || !b) return undefined;
  const xs = [a.x, a.x + a.width, b.x, b.x + b.width];
  const ys = [a.y, a.y + a.height, b.y, b.y + b.height];
  for (const p of connector.points ?? []) {
    xs.push(p.x);
    ys.push(p.y);
  }
  const x = Math.min(...xs) - pad;
  const y = Math.min(...ys) - pad;
  return {
    x,
    y,
    width: Math.max(...xs) + pad - x,
    height: Math.max(...ys) + pad - y,
  };
}

export interface DiagramVisibleElements {
  nodeIds: string[];
  connectorIds: string[];
}

/**
 * Nodes and connectors that intersect `area`. A connector counts when its
 * bounding box meets the area, so a long edge whose endpoints are both
 * off-screen but whose route crosses the area is included.
 */
export function queryDiagramVisible(
  nodes: readonly DiagramNode[],
  connectors: readonly DiagramConnector[],
  area: DiagramRect,
  index = buildDiagramSpatialIndex(nodes, connectors),
): DiagramVisibleElements {
  const ids = new Set(index.query(area));
  return {
    nodeIds: nodes.filter((n) => ids.has(n.id)).map((n) => n.id),
    connectorIds: connectors.filter((c) => ids.has(`c:${c.id}`)).map((c) => c.id),
  };
}

export function buildDiagramSpatialIndex(
  nodes: readonly DiagramNode[],
  connectors: readonly DiagramConnector[],
  cellSize?: number,
): DiagramSpatialIndex {
  const index = new DiagramSpatialIndex(cellSize);
  const byId = new Map<string, DiagramRect>();
  for (const n of nodes) {
    index.insert(n.id, n);
    byId.set(n.id, n);
  }
  for (const c of connectors) {
    const bounds = getDiagramConnectorBounds(c, byId);
    if (bounds) index.insert(`c:${c.id}`, bounds);
  }
  return index;
}
