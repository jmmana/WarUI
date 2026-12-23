import type { Example } from '../../lib/examples.js';
import {
  renderTreeView,
  treeViewSources,
} from '../../lib/tree-view-example.js';

const example: Example = {
  featureId: 'TREE-A01-F01',
  title: 'Nested data',
  description:
    'Give items with children and the tree draws them. A file explorer with folder icons.',
  expectedBehavior:
    'Folders open and close with a click on the arrow, a double click or the Right and Left keys.',
  element: 'war-tree-view',
  status: 'stable',
  controls: [],
  sources: treeViewSources(' folder-icons'),
  async render(target) {
    await renderTreeView(target, {
      folderIcons: true,
      defaultExpandedKeys: ['src'],
    });
  },
};

export default example;
