import { describe, expect, it } from 'vitest';
import { buildDiagramSpatialIndex, queryDiagramVisible } from './spatial.js';
import type { DiagramConnector, DiagramNode } from './model.js';

const node = (id: string, x: number, y: number) =>
  ({ id, type: 'r', x, y, width: 100, height: 50 }) as DiagramNode;

describe('spatial index', () => {
  it('matches a brute-force intersection check', () => {
    const nodes = Array.from({ length: 800 }, (_, i) => node(`n${i}`, (i * 137) % 9000, (i * 241) % 7000));
    const index = buildDiagramSpatialIndex(nodes, []);
    for (const area of [
      { x: 0, y: 0, width: 800, height: 600 },
      { x: 4000, y: 3000, width: 1200, height: 900 },
      { x: -500, y: -500, width: 100, height: 100 },
    ]) {
      const expected = nodes
        .filter((n) => n.x <= area.x + area.width && n.x + n.width >= area.x && n.y <= area.y + area.height && n.y + n.height >= area.y)
        .map((n) => n.id);
      expect(queryDiagramVisible(nodes, [], area, index).nodeIds.sort()).toEqual(expected.sort());
    }
  });
  it('includes an edge whose endpoints are off-screen but whose route crosses the area', () => {
    const nodes = [node('a', -2000, 100), node('b', 3000, 100)];
    const edge = { id: 'e', source: { nodeId: 'a' }, target: { nodeId: 'b' } } as DiagramConnector;
    const hit = queryDiagramVisible(nodes, [edge], { x: 0, y: 0, width: 800, height: 600 });
    expect(hit.nodeIds).toEqual([]);
    expect(hit.connectorIds).toEqual(['e']);
    const miss = queryDiagramVisible(nodes, [edge], { x: 0, y: 2000, width: 800, height: 600 });
    expect(miss.connectorIds).toEqual([]);
  });
});
