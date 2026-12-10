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
  featureId: 'DIAG-A06-F05',
  title: 'Org-chart layout with compact leaves',
  description: 'Leaf children stack under their parent.',
  expectedBehavior:
    'With compactLeaves the leaves form a vertical list under the parent.',
  controls: [
    {
      name: 'compactLeaves',
      label: 'compactLeaves',
      type: 'checkbox',
      default: true,
    },
  ],
  setup(element, values) {
    const { nodes, edges } = graph();
    element.setData(nodes, edges);
    element.layout = {
      type: 'orgchart',
      compactLeaves: values.compactLeaves === true,
      autoRun: false,
    };
    element.runLayout();
  },
});
