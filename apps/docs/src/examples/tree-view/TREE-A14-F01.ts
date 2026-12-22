import type { Example } from '../../lib/examples.js';
import {
  renderTreeView,
  treeViewSources,
} from '../../lib/tree-view-example.js';

const example: Example = {
  featureId: 'TREE-A14-F01',
  title: 'Filter keeping ancestors',
  description:
    'Only the nodes that match and their folders stay. Accents do not matter.',
  expectedBehavior:
    'Typing guia finds Guía de inicio.md inside docs and marks the match; clearing restores the tree.',
  element: 'war-tree-view',
  status: 'stable',
  controls: [{ name: 'query', label: 'Query', type: 'text', default: 'guia' }],
  sources: treeViewSources(' filter="guia"'),
  async render(target, values) {
    const tree = await renderTreeView(target, { filter: String(values.query) });
    const input = target.ownerDocument.createElement('input');
    input.type = 'search';
    input.value = String(values.query);
    input.setAttribute('aria-label', 'Filter files');
    input.addEventListener('input', () => (tree.filter = input.value));
    target.prepend(input);
  },
};

export default example;
