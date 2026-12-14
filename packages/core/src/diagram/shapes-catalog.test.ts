import { describe, expect, it } from 'vitest';
import { DiagramShapeRegistry } from './shapes.js';

const sets = ['flowchart', 'geometric', 'bpmn', 'uml', 'network'] as const;

describe('shape catalog', () => {
  it('draws every built-in shape with a valid outline', async () => {
    const registry = new DiagramShapeRegistry();
    for (const set of sets) await registry.load(set);
    const categories = new Set<string>();
    for (const name of registry.list()) {
      const info = registry.get(name)!;
      categories.add(info.meta?.category ?? '');
      const params = Object.fromEntries(
        Object.entries(info.params ?? {}).map(([key, p]) => [key, p.default]),
      );
      const path = info.geometry({
        width: 120,
        height: 80,
        cornerRadius: [0, 0, 0, 0],
        params,
        node: { id: 'n', type: 'n', x: 0, y: 0, width: 120, height: 80 },
      } as never);
      expect(path, name).toMatch(/^M/);
      expect(path, name).not.toMatch(/NaN|undefined/);
    }
    expect([...categories].sort()).toEqual(
      ['basic', 'bpmn', 'flowchart', 'geometric', 'network', 'uml'].sort(),
    );
  });

  it('registers the BPMN, UML and network sets', async () => {
    const registry = new DiagramShapeRegistry();
    for (const set of sets) await registry.load(set);
    expect(registry.list('bpmn').length).toBeGreaterThanOrEqual(12);
  });
});
