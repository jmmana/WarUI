import type { Example } from '../../lib/examples.js';
import {
  renderTreeView,
  treeViewSources,
} from '../../lib/tree-view-example.js';

const example: Example = {
  featureId: 'TREE-A04-F03',
  title: 'Selection modes',
  description:
    'None, one or several nodes. Ctrl or Command toggles, Shift selects a range.',
  expectedBehavior:
    'With several: Space toggles, Shift and the arrows extend, Ctrl+A selects everything on show.',
  element: 'war-tree-view',
  status: 'stable',
  controls: [
    {
      name: 'mode',
      label: 'Selection mode',
      type: 'select',
      default: 'multiple',
      options: [
        { value: 'none', label: 'None' },
        { value: 'single', label: 'Single' },
        { value: 'multiple', label: 'Multiple' },
      ],
    },
  ],
  sources: treeViewSources(' selection-mode="multiple"'),
  async render(target, values) {
    await renderTreeView(target, {
      selectionMode: String(values.mode) as 'none' | 'single' | 'multiple',
      defaultExpandedKeys: ['src', 'docs'],
    });
  },
};

export default example;
