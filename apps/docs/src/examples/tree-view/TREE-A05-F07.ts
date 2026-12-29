import { choice } from '../../lib/element-example.js';
import type { Example } from '../../lib/examples.js';
import {
  renderTreeView,
  treeViewSources,
} from '../../lib/tree-view-example.js';

const example: Example = {
  featureId: 'TREE-A05-F07',
  title: 'Checkboxes with mixed parents',
  description:
    'Checking a folder checks everything inside; a part of it leaves the folder mixed.',
  expectedBehavior:
    'Space checks the focused node. Disabled files keep their state.',
  element: 'war-tree-view',
  status: 'stable',
  controls: [
    choice('cascade', 'checkMode', 'cascade', [
      'cascade',
      'down',
      'independent',
    ]),
  ],
  sources: treeViewSources(' checkboxes'),
  async render(target, values) {
    const tree = await renderTreeView(target, {
      checkboxes: true,
      checkMode: values.cascade as 'cascade',
      defaultCheckedKeys: ['button'],
      defaultExpandedKeys: ['src', 'components', 'docs'],
    });
    const button = target.ownerDocument.createElement('button');
    Object.assign(button, { type: 'button', textContent: 'Expand all' });
    button.addEventListener('click', () => tree.expandAll());
    target.prepend(button);
  },
};

export default example;
