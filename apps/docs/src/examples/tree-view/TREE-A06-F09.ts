import type { Example } from '../../lib/examples.js';
import {
  renderTreeView,
  treeViewSources,
} from '../../lib/tree-view-example.js';

const example: Example = {
  featureId: 'TREE-A06-F09',
  title: 'Keyboard and typeahead',
  description:
    'The WAI-ARIA tree keys: arrows, Home, End, page keys, Enter, Space, * and typing a name.',
  expectedBehavior:
    'Focus the tree and type gu to jump to the guide; press * to open every folder of the same level.',
  element: 'war-tree-view',
  status: 'stable',
  controls: [],
  sources: treeViewSources(),
  async render(target) {
    await renderTreeView(target, { defaultExpandedKeys: ['docs'] });
  },
};

export default example;
