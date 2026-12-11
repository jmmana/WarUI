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
  featureId: 'DIAG-A06-F16',
  title: 'Incremental relayout preserving the mental map',
  description: 'Stability keeps nodes near their old position.',
  expectedBehavior:
    'stability 1 keeps every node where it is; 0 moves them fully.',
  controls: [
    { name: 'stability', label: 'stability', type: 'number', default: 0.5 },
  ],
  setup(element, values) {
    const { nodes, edges } = graph();
    element.setData(nodes, edges);
    element.layout = {
      type: 'tree',
      stability: Number(values.stability),
      autoRun: false,
    };
    element.runLayout();
  },
});
