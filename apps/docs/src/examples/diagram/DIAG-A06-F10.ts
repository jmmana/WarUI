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

export default createDiagramFeatureExample({
  featureId: 'DIAG-A06-F10',
  title: 'Mind-map layout',
  description: 'Children split to the left and right of the root.',
  expectedBehavior: 'Alternate branches grow to opposite sides of the root.',
  controls: [],
  setup(element, values) {
    const { nodes, edges } = graph();
    element.setData(nodes, edges);
    element.layout = { type: 'mindmap', autoRun: false };
    element.runLayout();
  },
});
