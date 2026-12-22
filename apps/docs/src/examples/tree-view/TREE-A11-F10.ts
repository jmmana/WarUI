import type { Example } from '../../lib/examples.js';
import {
  TREE_VIEW_FILES,
  renderTreeView,
  treeViewSources,
} from '../../lib/tree-view-example.js';

const example: Example = {
  featureId: 'TREE-A11-F10',
  title: 'Move nodes by dragging or with the keyboard',
  description:
    'Drag a node before, after or inside another; Alt and the arrows do the same.',
  expectedBehavior:
    'Alt+Up and Down change the order, Alt+Right and Left the level. Each move is announced and can be canceled.',
  element: 'war-tree-view',
  status: 'stable',
  controls: [],
  sources: treeViewSources(' reorderable'),
  async render(target) {
    await renderTreeView(target, {
      reorderable: true,
      folderIcons: true,
      items: structuredClone(TREE_VIEW_FILES),
      defaultExpandedKeys: ['src', 'docs'],
    });
  },
};

export default example;
