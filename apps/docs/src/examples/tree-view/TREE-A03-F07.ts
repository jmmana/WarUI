import type { Example } from '../../lib/examples.js';
import {
  renderTreeView,
  treeViewSources,
} from '../../lib/tree-view-example.js';

const example: Example = {
  featureId: 'TREE-A03-F07',
  title: 'Expand all, collapse all and reveal',
  description: 'Buttons that call the methods of the tree.',
  expectedBehavior:
    'Reveal opens every ancestor of Dialog.ts, scrolls to it and focuses it.',
  element: 'war-tree-view',
  status: 'stable',
  controls: [],
  sources: treeViewSources(
    '',
    "tree.items = items;\n  tree.expandAll();\n  tree.collapseAll();\n  await tree.reveal('dialog');",
  ),
  async render(target) {
    const tree = await renderTreeView(target, {});
    const bar = target.ownerDocument.createElement('p');
    for (const [text, run] of [
      ['Expand all', () => tree.expandAll()],
      ['Collapse all', () => tree.collapseAll()],
      ['Reveal Dialog.ts', () => void tree.reveal('dialog')],
    ] as const) {
      const button = target.ownerDocument.createElement('button');
      button.type = 'button';
      button.textContent = text;
      button.addEventListener('click', run);
      bar.append(button, ' ');
    }
    target.prepend(bar);
  },
};

export default example;
