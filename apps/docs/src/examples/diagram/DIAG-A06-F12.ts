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
  featureId: 'DIAG-A06-F12',
  title: 'Edge routing styles during layout',
  description: 'Layout sets every connector to one routing style.',
  expectedBehavior: 'After the layout all connectors use the chosen route.',
  controls: [
    {
      name: 'edgeRouting',
      label: 'edgeRouting',
      type: 'select',
      default: 'orthogonal',
      options: [
        { value: 'orthogonal', label: 'orthogonal' },
        { value: 'straight', label: 'straight' },
        { value: 'bezier', label: 'bezier' },
      ],
    },
  ],
  setup(element, values) {
    const { nodes, edges } = graph();
    element.setData(nodes, edges);
    element.layout = {
      type: 'hierarchical',
      edgeRouting: String(values.edgeRouting),
      autoRun: false,
    };
    element.runLayout();
  },
});
