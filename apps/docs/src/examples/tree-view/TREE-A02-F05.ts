import type { Example } from '../../lib/examples.js';
import {
  renderTreeView,
  treeViewSources,
} from '../../lib/tree-view-example.js';

const example: Example = {
  featureId: 'TREE-A02-F05',
  title: 'Lazy loading with Retry',
  description:
    'Children load on the first expansion. The first try of the second node fails.',
  expectedBehavior:
    'A spinner shows on the node while loading. A failed node says so and offers Retry; the Right key retries too.',
  element: 'war-tree-view',
  status: 'stable',
  controls: [],
  sources: treeViewSources(
    ' folder-icons',
    'tree.items = items;\n  tree.loadChildren = (item, { signal }) => fetchChildren(item.id, signal);',
  ),
  async render(target) {
    let failures = 0;
    await renderTreeView(target, {
      items: [
        { id: 'projects', label: 'Projects' },
        { id: 'archive', label: 'Archive (fails once)' },
      ],
      folderIcons: true,
      loadChildren: (item, { key }) =>
        new Promise((resolve, reject) =>
          setTimeout(() => {
            if (key === 'archive' && !failures++) reject(new Error('offline'));
            else
              resolve([
                { id: `${key}-1`, label: `${item.label} 2025` },
                {
                  id: `${key}-2`,
                  label: 'Notes.txt',
                  hasChildren: false,
                },
              ]);
          }, 800),
        ),
    });
  },
};

export default example;
