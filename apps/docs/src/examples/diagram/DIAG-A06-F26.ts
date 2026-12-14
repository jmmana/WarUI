import { registerDiagramLayout } from '@warlockcode/warui-core';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

function graph() {
  const nodes = Array.from({ length: 12 }, (_, i) => ({
    id: `n${i}`,
    text: i === 0 ? 'Root' : `Node ${i}`,
    x: 0,
    y: 0,
  }));
  const edges = nodes
    .slice(1)
    .map((n, i) => ({ from: `n${Math.floor(i / 2)}`, to: n.id }));
  return { nodes, edges };
}
registerDiagramLayout(
  'diagonal',
  (nodes) => new Map(nodes.map((n, i) => [n.id, { x: i * 70, y: i * 50 }])),
);

export default createDiagramFeatureExample({
  featureId: 'DIAG-A06-F26',
  title: 'Custom layout plugin API',
  description: 'registerDiagramLayout adds a named layout.',
  expectedBehavior: 'The diagonal plugin lines nodes up on a diagonal.',
  controls: [],
  setup(element, values) {
    const { nodes, edges } = graph();
    element.setData(nodes, edges);
    element.layout = { type: 'diagonal', autoRun: false };
    element.runLayout();
  },
});
