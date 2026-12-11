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
  featureId: 'DIAG-A06-F09',
  title: 'Force-directed layout with deterministic seed',
  description: 'Same seed, same picture.',
  expectedBehavior:
    'Re-running with the same seed gives identical positions; another seed gives another picture.',
  controls: [
    { name: 'seed', label: 'seed', type: 'number', default: 1 },
    { name: 'iterations', label: 'iterations', type: 'number', default: 150 },
  ],
  setup(element, values) {
    const { nodes, edges } = graph();
    element.setData(nodes, edges);
    element.layout = {
      type: 'force',
      seed: Number(values.seed),
      iterations: Number(values.iterations),
      autoRun: false,
    };
    element.runLayout();
  },
});
