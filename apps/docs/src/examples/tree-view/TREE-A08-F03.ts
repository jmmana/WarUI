import type { Example } from '../../lib/examples.js';
import {
  renderTreeView,
  treeViewSources,
} from '../../lib/tree-view-example.js';

const example: Example = {
  featureId: 'TREE-A08-F03',
  title: 'Custom node template',
  description:
    'A function draws each node; state says its level, selection and checks.',
  expectedBehavior:
    'Each node shows its name and, for folders, how many entries it holds.',
  element: 'war-tree-view',
  status: 'stable',
  controls: [],
  sources: treeViewSources(
    ' folder-icons',
    'tree.items = items;\n  tree.renderNode = (item, state) => `${item.label} (${state.level})`;',
  ),
  async render(target) {
    await renderTreeView(target, {
      folderIcons: true,
      defaultExpandedKeys: ['src'],
      renderNode: (item) =>
        item.children
          ? `${item.label} (${item.children.length})`
          : String(item.label),
    });
  },
};

export default example;
