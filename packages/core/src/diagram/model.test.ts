import { describe, expect, it } from 'vitest';
import {
  createDiagramModel,
  DiagramModel,
  DiagramModelError,
} from './index.js';
import type { DiagramConnector, DiagramNode } from './index.js';

const firstNode: DiagramNode = {
  id: 'first',
  type: 'task',
  x: 10,
  y: 20,
  width: 80,
  height: 40,
  ports: [{ id: 'out', x: 80, y: 20, direction: 'output' }],
  data: { label: 'First' },
};

const secondNode: DiagramNode = {
  id: 'second',
  type: 'task',
  x: 140,
  y: 20,
  width: 80,
  height: 40,
  ports: [{ id: 'in', x: 0, y: 20, direction: 'input' }],
};

const edge: DiagramConnector = {
  id: 'edge',
  source: { nodeId: 'first', portId: 'out' },
  target: { nodeId: 'second', portId: 'in' },
  points: [{ x: 120, y: 40 }],
};

describe('DiagramModel', () => {
  it('constructs an empty model and exposes isolated snapshots', () => {
    const model = createDiagramModel();
    expect(model).toBeInstanceOf(DiagramModel);
    expect(model.getSnapshot()).toEqual({ nodes: [], connectors: [] });
    model.addNode(firstNode);
    const exposed = model.getNode('first');
    if (exposed) exposed.data!.label = 'mutated';
    expect(model.getNode('first')?.data?.label).toBe('First');
    expect(model.nodes).toHaveLength(1);
  });

  it('validates node geometry, required identifiers, and unique ports', () => {
    const model = new DiagramModel();
    expect(() => model.addNode({ ...firstNode, width: -1 })).toThrow(DiagramModelError);
    expect(() => model.addNode({ ...firstNode, x: Number.NaN })).toThrow(DiagramModelError);
    expect(() => model.addNode({ ...firstNode, id: ' ' })).toThrow(DiagramModelError);
    expect(() =>
      model.addNode({ ...firstNode, ports: [{ id: 'x', x: 0, y: 0 }, { id: 'x', x: 1, y: 1 }] }),
    ).toThrow(DiagramModelError);
    model.addNode(firstNode);
    expect(() => model.addNode(firstNode)).toThrow('already exists');
  });

  it('updates nodes without changing their identity and rejects unknown nodes', () => {
    const model = new DiagramModel({ nodes: [firstNode], connectors: [] });
    model.updateNode('first', { x: 30, data: { label: 'Updated' } });
    expect(model.getNode('first')).toMatchObject({ id: 'first', x: 30, data: { label: 'Updated' } });
    expect(() => model.updateNode('missing', { x: 1 })).toThrow('Unknown node');
    expect(() => model.updateNode('first', { height: -2 })).toThrow(DiagramModelError);
  });

  it('validates connector endpoints and removes connected edges with a node', () => {
    const model = new DiagramModel({ nodes: [firstNode, secondNode], connectors: [] });
    model.addConnector(edge);
    expect(model.connectors).toEqual([edge]);
    expect(() => model.addConnector(edge)).toThrow('already exists');
    expect(() => model.addConnector({ ...edge, id: 'bad', source: { nodeId: 'missing' } })).toThrow('Unknown endpoint node');
    expect(() => model.addConnector({ ...edge, id: 'bad-port', source: { nodeId: 'first', portId: 'missing' } })).toThrow('Unknown endpoint port');
    expect(() => model.addConnector({ ...edge, id: 'bad-point', points: [{ x: Infinity, y: 0 }] })).toThrow(DiagramModelError);
    expect(model.removeNode('first')).toBe(true);
    expect(model.removeNode('first')).toBe(false);
    expect(model.connectors).toEqual([]);
    expect(model.removeConnector('missing')).toBe(false);
  });

  it('accepts valid constructor snapshots and returns defensive connector copies', () => {
    const model = new DiagramModel({ nodes: [firstNode, secondNode], connectors: [edge] });
    const connector = model.connectors[0]!;
    connector.source.nodeId = 'changed';
    expect(model.connectors[0]?.source.nodeId).toBe('first');
    expect(model.getSnapshot().nodes).toHaveLength(2);
  });
});
