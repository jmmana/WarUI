import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

function graph() {
  const nodes = Array.from({ length: 12 }, (_, i) => ({
    id: `n${i}`,
    text: i % 3 === 0 ? 'A much longer label for this node' : `Node ${i}`,
    x: 0,
    y: 0,
  }));
  const edges = nodes
    .slice(1)
    .map((n, i) => ({ from: `n${Math.floor(i / 2)}`, to: n.id }));
  return { nodes, edges };
}

export default createDiagramFeatureExample({
  featureId: 'DIAG-A06-F13',
  title: 'Variable node sizes and label-aware spacing',
  description: 'Nodes widen to fit their label before layout.',
  expectedBehavior: 'Long labels get wider nodes and the spacing follows.',
  controls: [
    {
      name: 'labelPadding',
      label: 'labelPadding',
      type: 'number',
      default: 12,
    },
  ],
  setup(element, values) {
    const { nodes, edges } = graph();
    element.setData(nodes, edges);
    element.layout = {
      type: 'grid',
      columns: 3,
      labelPadding: Number(values.labelPadding),
      autoRun: false,
    };
    element.runLayout();
  },
});
