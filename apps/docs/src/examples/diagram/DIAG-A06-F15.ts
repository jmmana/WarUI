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
  featureId: 'DIAG-A06-F15',
  title: 'Animated layout transitions',
  description: 'Nodes glide to their new place; reduced motion jumps.',
  expectedBehavior:
    'With animate the move takes 400 ms unless the user prefers reduced motion.',
  controls: [
    { name: 'animate', label: 'animate', type: 'number', default: 400 },
  ],
  setup(element, values) {
    const { nodes, edges } = graph();
    element.setData(nodes, edges);
    element.layout = {
      type: 'tree',
      animate: Number(values.animate),
      autoRun: false,
    };
    element.runLayout();
  },
});
