import type { DiagramConnector, DiagramNode } from './model.js';

export interface DiagramSearchOptions {
  caseSensitive?: boolean;
  wholeWord?: boolean;
  /** Also search connector labels. */
  includeEdges?: boolean;
}

export const DIAGRAM_SEARCH_MAX_QUERY = 500;

function fold(value: string, caseSensitive: boolean): string {
  const base = value.normalize('NFD').replace(/\p{M}+/gu, '');
  return caseSensitive ? base : base.toLocaleLowerCase();
}

/** Accent-insensitive text match, honouring case and whole-word options. */
export function matchesDiagramText(
  text: string,
  query: string,
  options: DiagramSearchOptions = {},
): boolean {
  const q = fold(query.slice(0, DIAGRAM_SEARCH_MAX_QUERY), !!options.caseSensitive);
  if (!q) return false;
  const t = fold(text, !!options.caseSensitive);
  let from = 0;
  for (;;) {
    const at = t.indexOf(q, from);
    if (at < 0) return false;
    if (!options.wholeWord) return true;
    const before = at === 0 ? '' : t[at - 1]!;
    const after = t[at + q.length] ?? '';
    if (!/[\p{L}\p{N}_]/u.test(before) && !/[\p{L}\p{N}_]/u.test(after))
      return true;
    from = at + 1;
  }
}

function labelOf(node: DiagramNode): string {
  const label = node.data?.label;
  return typeof label === 'string' ? label : node.id;
}

/**
 * Ids of the elements whose label matches, in reading order (top to bottom,
 * then left to right). Connectors follow their midpoint between its ends.
 */
export function findDiagramElements(
  nodes: readonly DiagramNode[],
  connectors: readonly DiagramConnector[],
  query: string,
  options: DiagramSearchOptions = {},
): string[] {
  if (!query.trim()) return [];
  const hits: { id: string; x: number; y: number }[] = [];
  for (const node of nodes)
    if (matchesDiagramText(labelOf(node), query, options))
      hits.push({ id: node.id, x: node.x, y: node.y });
  if (options.includeEdges) {
    const byId = new Map(nodes.map((n) => [n.id, n]));
    for (const c of connectors) {
      const text = (c.labels ?? []).map((l) => l.text).join(' ');
      if (!text || !matchesDiagramText(text, query, options)) continue;
      const a = byId.get(c.source.nodeId);
      const b = byId.get(c.target.nodeId);
      hits.push({
        id: c.id,
        x: ((a?.x ?? 0) + (b?.x ?? 0)) / 2,
        y: ((a?.y ?? 0) + (b?.y ?? 0)) / 2,
      });
    }
  }
  return hits
    .sort((p, q) => p.y - q.y || p.x - q.x || p.id.localeCompare(q.id))
    .map((h) => h.id);
}

/** Next index in a match list; undefined when wrapping is off at the edge. */
export function stepDiagramMatch(
  index: number,
  total: number,
  direction: 1 | -1,
  wrap: boolean,
): number | undefined {
  if (total === 0) return undefined;
  const next = index + direction;
  if (next >= 0 && next < total) return next;
  return wrap ? (next + total) % total : undefined;
}
