import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

function graph(n: number) {
  const nodes = Array.from({ length: n }, (_, i) => ({ id: `n${i}`, text: `Step ${i + 1}`, x: 0, y: 0 }));
  const edges = nodes.slice(1).map((node, i) => ({ from: `n${Math.floor(i / 2)}`, to: node.id }));
  if (n > 8) edges.push({ from: `n${n - 1}`, to: 'n3' }, { from: 'n6', to: `n${n - 2}` });
  return { nodes, edges };
}

export default createDiagramFeatureExample({
  featureId: 'DIAG-A06-F22',
  title: 'Viewport fit after layout',
  description: 'layout.viewportAfter, fitPadding and maxZoomOnFit decide the view after runLayout().',
  expectedBehavior:
    'keepFocused keeps the selected node at the same screen position after relayout; fitAll shows everything within the padding without exceeding maxZoomOnFit.',
  controls: [
    { name: 'viewportAfter', label: 'viewportAfter', type: 'select', default: 'fitAll', options: [{ value: 'fitAll', label: 'fitAll' }, { value: 'keepCurrent', label: 'keepCurrent' }, { value: 'keepFocused', label: 'keepFocused' }, { value: 'centerFocused', label: 'centerFocused' }] },
    { name: 'fitPadding', label: 'fitPadding', type: 'number', default: 32, min: 0, max: 200 },
    { name: 'maxZoomOnFit', label: 'maxZoomOnFit', type: 'number', default: 1.5, min: 0.2, max: 4 },
  ],
  setup(element, values, target) {
    element.layout = {
      type: 'hierarchical',
      orientation: 'LR',
      viewportAfter: String(values.viewportAfter),
      fitPadding: Number(values.fitPadding),
      maxZoomOnFit: Number(values.maxZoomOnFit),
    };
    const { nodes, edges } = graph(100);
    element.setData(nodes, edges);
    element.runLayout({ viewportAfter: 'fitAll' });
    const b = target.ownerDocument.createElement('button');
    b.type = 'button';
    b.textContent = 'Relayout (TB)';
    b.addEventListener('click', () => element.runLayout({ orientation: 'TB' }));
    target.append(b);
  },
});
