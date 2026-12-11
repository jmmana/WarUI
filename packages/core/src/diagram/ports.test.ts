import { describe, expect, it } from 'vitest';
import type { DiagramNode } from './model.js';
import { fanOffsets, nearestPort, portAccessibleName, resolveNodePorts, validatePortConnection } from './ports.js';

const node = (id: string, ports: DiagramNode['ports'], extra: Partial<DiagramNode> = {}): DiagramNode => ({ id, type: 't', x: 0, y: 0, width: 100, height: 50, ports, ...extra });
describe('ports', () => {
  it('places by side and distributes', () => {
    const p = resolveNodePorts(node('a', [{ id: '1', x: 0, y: 0, side: 'top' }, { id: '2', x: 0, y: 0, side: 'top' }, { id: '3', x: 0, y: 0, side: 'right', offset: 0.5 }]));
    expect(p[0]!.x).toBeCloseTo(100 / 3);
    expect(p[0]!.y).toBe(0);
    expect(p[1]!.x).toBeCloseTo(200 / 3);
    expect(p[2]).toMatchObject({ x: 100, y: 25 });
  });
  it('group defaults', () => {
    const p = resolveNodePorts(node('a', [{ id: '1', x: 0, y: 0, group: 'in', side: 'left' }], { portGroups: { in: { direction: 'input', shape: 'square' } } }));
    expect(p[0]).toMatchObject({ direction: 'input', shape: 'square' });
  });
  it('validates direction, types, limits', () => {
    const a = node('a', [{ id: 'o', x: 0, y: 0, direction: 'output', portType: 'num' }]);
    const b = node('b', [{ id: 'i', x: 0, y: 0, direction: 'input', accepts: ['str'], maxConnections: 1 }]);
    const from = { node: a, port: a.ports![0]! }, to = { node: b, port: b.ports![0]! };
    expect(validatePortConnection(from, to, [])).toMatch(/does not accept/);
    to.port.accepts = ['num'];
    expect(validatePortConnection(from, to, [])).toBeUndefined();
    expect(validatePortConnection(from, to, [{ id: 'c', source: { nodeId: 'a', portId: 'o' }, target: { nodeId: 'b', portId: 'i' } }])).toMatch(/at most 1/);
    expect(validatePortConnection(to, from, [])).toMatch(/only/);
  });
  it('nearest, name, fan', () => {
    const a = node('a', [{ id: 'o', x: 100, y: 25, label: 'Out' }]);
    expect(nearestPort({ x: 105, y: 25 }, [a], 10)?.port.id).toBe('o');
    expect(nearestPort({ x: 150, y: 25 }, [a], 10)).toBeUndefined();
    expect(portAccessibleName(a, a.ports![0]!, [])).toBe('Out, port, 0 connections');
    expect(fanOffsets(3, 10)).toEqual([-10, 0, 10]);
  });
});
