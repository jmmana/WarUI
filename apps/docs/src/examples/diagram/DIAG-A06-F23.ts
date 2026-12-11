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
  featureId: 'DIAG-A06-F23',
  title: 'Layout lifecycle events and cancellation',
  description:
    'war-layout-start is cancelable; war-layout-end reports the count.',
  expectedBehavior: 'Check Cancel to see war-layout-cancel and no movement.',
  controls: [
    { name: 'cancel', label: 'cancel', type: 'checkbox', default: false },
  ],
  setup(element, values) {
    const { nodes, edges } = graph();
    element.setData(nodes, edges);
    element.layout = { type: 'tree' };
    const before = element.getLayout();
    void before;
    element.addEventListener('war-layout-start', (event) => {
      if (values.cancel === true) event.preventDefault();
    });
    element.runLayout();
  },
});
