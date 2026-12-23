import { getNodeCentre } from './sankey-relax.js';
import type {
  SankeyLinkInput,
  SankeyLinkLayout,
  SankeyNodeLayout,
} from './sankey-layout.js';

/** Returns the forward ribbons of a node end, ordered by the node at the other end. */
function getRibbonsAt(
  placed: SankeyLinkLayout[],
  nodes: Map<string, SankeyNodeLayout>,
  key: string,
  side: 'source' | 'target',
): SankeyLinkLayout[] {
  return placed
    .filter((l) => l[side] === key && !l.back)
    .sort(
      (a, b) =>
        getNodeCentre(nodes.get(side === 'source' ? a.target : a.source)!) -
        getNodeCentre(nodes.get(side === 'source' ? b.target : b.source)!),
    );
}

/** Creates the ribbons; they leave and enter each node in the order of the node at the other end. */
export function createSankeyRibbons(
  nodes: Map<string, SankeyNodeLayout>,
  links: SankeyLinkInput[],
  back: Set<string>,
  ky: number,
): SankeyLinkLayout[] {
  const placed: SankeyLinkLayout[] = links.map((l) => ({
    ...l,
    v0: 0,
    v1: 0,
    width: l.value * ky,
    back: back.has(l.id),
  }));
  const cursorOut = new Map<string, number>();
  const cursorIn = new Map<string, number>();
  for (const n of nodes.values()) {
    let at = n.v;
    for (const l of getRibbonsAt(placed, nodes, n.key, 'source')) {
      l.v0 = at + l.width / 2;
      at += l.width;
    }
    cursorOut.set(n.key, at);
    at = n.v;
    for (const l of getRibbonsAt(placed, nodes, n.key, 'target')) {
      l.v1 = at + l.width / 2;
      at += l.width;
    }
    cursorIn.set(n.key, at);
  }
  for (const l of placed.filter((p) => p.back)) {
    l.v0 = (cursorOut.get(l.source) ?? 0) + l.width / 2;
    cursorOut.set(l.source, cursorOut.get(l.source)! + l.width);
    l.v1 = (cursorIn.get(l.target) ?? 0) + l.width / 2;
    cursorIn.set(l.target, cursorIn.get(l.target)! + l.width);
  }
  return placed;
}
