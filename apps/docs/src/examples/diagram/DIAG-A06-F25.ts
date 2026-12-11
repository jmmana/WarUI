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
  featureId: 'DIAG-A06-F25',
  title: 'Saving and restoring layout positions',
  description: 'Positions can be saved and restored later.',
  expectedBehavior:
    'Layout, Save, drag or relayout, Restore returns the saved positions.',
  controls: [],
  setup(element, values, target) {
    const { nodes, edges } = graph();
    element.setData(nodes, edges);
    element.layout = { type: 'tree' };
    element.runLayout();
    const api = element as unknown as {
      getLayoutPositions(): Record<string, { x: number; y: number }>;
      applyLayoutPositions(p: Record<string, { x: number; y: number }>): number;
    };
    const saved = api.getLayoutPositions();
    const doc = target.ownerDocument;
    for (const [label, run] of [
      ['Relayout as grid', () => element.runLayout({ type: 'grid' })],
      ['Restore saved', () => api.applyLayoutPositions(saved)],
    ] as const) {
      const button = doc.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.addEventListener('click', () => void run());
      target.append(button);
    }
  },
});
