import { expect, test } from 'vitest';
import { validateDiagramDocument } from './serialization.js';

const node = (id: string) => ({ id, type: 'process', x: 0, y: 0, width: 10, height: 10 });

test('valid document has no issues', () => {
  expect(validateDiagramDocument({ version: 1, model: { nodes: [node('a')], connectors: [] } })).toEqual([]);
});
test('reports broken references and duplicates with paths', () => {
  const issues = validateDiagramDocument({
    version: 1,
    model: {
      nodes: [node('a'), node('a')],
      connectors: [{ id: 'c', source: { nodeId: 'a' }, target: { nodeId: 'zz' } }],
    },
  });
  expect(issues.map((i) => i.path)).toEqual(['model.nodes[1].id', 'model.connectors[0].target.nodeId']);
});
test('strict rejects unknown keys, non-strict accepts', () => {
  const d = { version: 1, extra: 1, model: { nodes: [], connectors: [] } };
  expect(validateDiagramDocument(d)).toEqual([]);
  expect(validateDiagramDocument(d, { strict: true })).toHaveLength(1);
});
