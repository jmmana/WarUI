import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

function graph() {
  const nodes = Array.from({ length: 12 }, (_, i) => ({
    id: `n${i}`,
    text: `Node ${i}`,
    x: 0,
    y: 0,
  }));
  const edges = [0, 3, 6, 9].flatMap((s) => [
    { from: `n${s}`, to: `n${s + 1}` },
    { from: `n${s}`, to: `n${s + 2}` },
  ]);
  return { nodes, edges };
}

export default createDiagramFeatureExample({
  featureId: 'DIAG-A06-F14',
  title: 'Disconnected component packing',
  description: 'Separate components are laid out alone and packed.',
  expectedBehavior: 'Unconnected groups sit side by side without overlapping.',
  controls: [
    {
      name: 'packComponents',
      label: 'packComponents',
      type: 'checkbox',
      default: true,
    },
  ],
  setup(element, values) {
    const { nodes, edges } = graph();
    element.setData(nodes, edges);
    element.layout = {
      type: 'hierarchical',
      packComponents: values.packComponents === true,
      autoRun: false,
    };
    element.runLayout();
  },
});
