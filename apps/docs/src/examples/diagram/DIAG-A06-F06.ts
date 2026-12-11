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
  featureId: 'DIAG-A06-F06',
  title: 'Radial layout',
  description:
    'Depth rings around the root with a configurable ring step and start angle.',
  expectedBehavior:
    'Changing radialStep widens the rings; startAngle rotates them.',
  controls: [
    { name: 'radialStep', label: 'radialStep', type: 'number', default: 160 },
    { name: 'startAngle', label: 'startAngle', type: 'number', default: 0 },
  ],
  setup(element, values) {
    const { nodes, edges } = graph();
    element.setData(nodes, edges);
    element.layout = {
      type: 'radial',
      radialStep: Number(values.radialStep),
      startAngle: Number(values.startAngle),
      autoRun: false,
    };
    element.runLayout();
  },
});
