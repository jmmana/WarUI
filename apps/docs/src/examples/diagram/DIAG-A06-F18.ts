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
  featureId: 'DIAG-A06-F18',
  title: 'Partial layout of a selection',
  description: 'Only the selected nodes move.',
  expectedBehavior: 'Select some nodes and press Layout selection.',
  controls: [],
  setup(element, values, target) {
    const { nodes, edges } = graph();
    element.setData(nodes, edges);
    element.layout = { type: 'tree' };
    element.runLayout();
    const doc = target.ownerDocument;
    const button = doc.createElement('button');
    button.type = 'button';
    button.textContent = 'Layout selection';
    button.addEventListener('click', () =>
      (
        element as unknown as {
          layoutSelection(o?: Record<string, unknown>): void;
        }
      ).layoutSelection({ type: 'grid', columns: 2 }),
    );
    target.append(button);
  },
});
