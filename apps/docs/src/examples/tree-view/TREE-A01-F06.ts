import type { Example } from '../../lib/examples.js';
import {
  renderTreeView,
  treeViewSources,
} from '../../lib/tree-view-example.js';

const PEOPLE = [
  { id: 1, name: 'Ana Ruiz' },
  { id: 2, name: 'Luis Vega', managerId: 1 },
  { id: 3, name: 'Marta Gil', managerId: 1 },
  { id: 4, name: 'Iván Soto', managerId: 2 },
];

const example: Example = {
  featureId: 'TREE-A01-F06',
  title: 'Flat list with parent ids',
  description: 'Rows that name their parent, as a database returns them.',
  expectedBehavior:
    'Each person appears under the manager named in the managerId field.',
  element: 'war-tree-view',
  status: 'stable',
  controls: [],
  sources: treeViewSources(
    ' parent-field="managerId" label-field="name" default-expand-depth="2"',
  ),
  async render(target) {
    await renderTreeView(target, {
      items: PEOPLE,
      parentField: 'managerId',
      labelField: 'name',
      defaultExpandDepth: 2,
    });
  },
};

export default example;
