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
  featureId: 'DIAG-A06-F21',
  title: 'Layout constraints',
  description: 'Align nodes and force a shared rank.',
  expectedBehavior: 'n3 and n4 share a row; n0 and n11 share a column.',
  controls: [],
  setup(element, values) {
    const { nodes, edges } = graph();
    element.setData(nodes, edges);
    element.layout = {
      type: 'tree',
      constraints: {
        sameRank: [['n3', 'n4']],
        align: [{ ids: ['n0', 'n11'], axis: 'x' }],
      },
      autoRun: false,
    };
    element.runLayout();
  },
});
