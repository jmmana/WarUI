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
  featureId: 'DIAG-A06-F04',
  title: 'Tree layout',
  description: 'Parents are centred over their children.',
  expectedBehavior: 'Each parent sits midway over its first and last child.',
  controls: [
    {
      name: 'orientation',
      label: 'orientation',
      type: 'select',
      default: 'TB',
      options: [
        { value: 'TB', label: 'TB' },
        { value: 'LR', label: 'LR' },
        { value: 'BT', label: 'BT' },
        { value: 'RL', label: 'RL' },
      ],
    },
  ],
  setup(element, values) {
    const { nodes, edges } = graph();
    element.setData(nodes, edges);
    element.layout = {
      type: 'tree',
      orientation: String(values.orientation),
      autoRun: false,
    };
    element.runLayout();
  },
});
