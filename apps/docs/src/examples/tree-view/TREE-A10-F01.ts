import type { Example } from '../../lib/examples.js';
import {
  renderTreeView,
  treeViewSources,
} from '../../lib/tree-view-example.js';

const example: Example = {
  featureId: 'TREE-A10-F01',
  title: 'Ten thousand rows',
  description: 'Past 500 rows only the ones in view are drawn.',
  expectedBehavior:
    'Scrolling and End stay quick; aria-setsize still says 10000.',
  element: 'war-tree-view',
  status: 'stable',
  controls: [],
  sources: treeViewSources(),
  async render(target) {
    await renderTreeView(target, {
      items: Array.from({ length: 10_000 }, (_, index) => ({
        id: index,
        label: `Record ${index + 1}`,
      })),
    });
  },
};

export default example;
