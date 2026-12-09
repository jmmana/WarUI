import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A01-F09',
    title: 'Hierarchy path',
    description: 'Walk parent references from the selected node to the root.',
    expectedBehavior:
      'Switch the selected node to display its ancestors in order.',
    controls: [
      {
        name: 'node',
        label: 'Selected node',
        type: 'select',
        default: 'install',
        options: ['home', 'guides', 'install'].map((value) => ({
          value,
          label: value,
        })),
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'tree, currentId, idField, parentField',
        description:
          'Walk parent references from the selected node to the root.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Guides' }],
  (trail, values) => {
    trail.tree = [
      { id: 'home', label: 'Home', href: '#home' },
      { id: 'guides', parentId: 'home', label: 'Guides', href: '#guides' },
      { id: 'install', parentId: 'guides', label: 'Installation' },
    ];
    trail.currentId = String(values.node);
  },
);
