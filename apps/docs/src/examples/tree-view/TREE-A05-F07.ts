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
    {
      name: 'independent',
      label: 'Independent checks',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: treeViewSources(' checkboxes'),
  async render(target, values) {
    await renderTreeView(target, {
      checkboxes: true,
      checkMode: values.independent ? 'independent' : 'cascade',
      defaultCheckedKeys: ['button'],
      defaultExpandedKeys: ['src', 'components', 'docs'],
    });
  },
};

export default example;
