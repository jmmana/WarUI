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
  featureId: 'DIAG-A06-F17',
  title: 'Pinned nodes and fixed positions',
  description: 'Pinned nodes keep their position when laying out.',
  expectedBehavior: 'The root stays put while the rest is arranged.',
  controls: [],
  setup(element, values) {
    const { nodes, edges } = graph();
    element.setData(nodes, edges);
    element.layout = { type: 'tree', pinned: ['n0'], autoRun: false };
    element.runLayout();
  },
});
