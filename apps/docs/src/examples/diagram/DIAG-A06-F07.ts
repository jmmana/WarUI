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
  featureId: 'DIAG-A06-F07',
  title: 'Circular layout',
  description: 'Nodes on a circle with radius, start angle and direction.',
  expectedBehavior: 'Radius resizes the circle; clockwise reverses the order.',
  controls: [
    { name: 'radius', label: 'radius', type: 'number', default: 220 },
    { name: 'startAngle', label: 'startAngle', type: 'number', default: -90 },
    { name: 'clockwise', label: 'clockwise', type: 'checkbox', default: true },
  ],
  setup(element, values) {
    const { nodes, edges } = graph();
    element.setData(nodes, edges);
    element.layout = {
      type: 'circular',
      radius: Number(values.radius),
      startAngle: Number(values.startAngle),
      clockwise: values.clockwise === true,
      autoRun: false,
    };
    element.runLayout();
  },
});
