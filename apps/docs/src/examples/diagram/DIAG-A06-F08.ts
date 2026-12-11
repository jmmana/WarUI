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
  featureId: 'DIAG-A06-F08',
  title: 'Grid layout',
  description: 'Rows and columns with a column count.',
  expectedBehavior: 'The number of columns follows the control.',
  controls: [{ name: 'columns', label: 'columns', type: 'number', default: 4 }],
  setup(element, values) {
    const { nodes, edges } = graph();
    element.setData(nodes, edges);
    element.layout = {
      type: 'grid',
      columns: Number(values.columns),
      autoRun: false,
    };
    element.runLayout();
  },
});
