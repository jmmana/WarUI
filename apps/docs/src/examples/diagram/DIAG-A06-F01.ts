import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

function graph(n: number) {
  const nodes = Array.from({ length: n }, (_, i) => ({ id: `n${i}`, text: `Step ${i + 1}`, x: 0, y: 0 }));
  const edges = nodes.slice(1).map((node, i) => ({ from: `n${Math.floor(i / 2)}`, to: node.id }));
  if (n > 8) edges.push({ from: `n${n - 1}`, to: 'n3' }, { from: 'n6', to: `n${n - 2}` });
  return { nodes, edges };
}

export default createDiagramFeatureExample({
  featureId: 'DIAG-A06-F01',
  title: 'Applying an automatic layout',
  description: 'layout.type and runLayout() arrange nodes that have no stored coordinates; autoRun applies it when data arrives.',
  expectedBehavior:
    'Nodes load arranged without overlaps. Shuffle scatters them, Run layout restores an arranged state, changing the type re-arranges.',
  controls: [
    { name: 'type', label: 'layout.type', type: 'select', default: 'hierarchical', options: [{ value: 'hierarchical', label: 'hierarchical' }, { value: 'tree', label: 'tree' }, { value: 'radial', label: 'radial' }, { value: 'force', label: 'force' }, { value: 'circular', label: 'circular' }, { value: 'grid', label: 'grid' }] },
    { name: 'autoRun', label: 'autoRun', type: 'checkbox', default: true },
  ],
  setup(element, values, target) {
    const doc = target.ownerDocument;
    const type = String(values.type);
    element.layout = { type, autoRun: values.autoRun !== false };
    const { nodes, edges } = graph(15);
    element.setData(nodes, edges);
    if (values.autoRun === false) element.runLayout();
    const button = (label: string, run: () => void) => {
      const b = doc.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.addEventListener('click', run);
      target.append(b);
    };
    button('Shuffle positions', () => {
      element.model.nodes.forEach((n, i) => element.updateNode(n.id, { x: (i * 97) % 400, y: (i * 53) % 300 }));
    });
    button('Run layout', () => element.runLayout());
  },
});
