import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A01-F05',
    title: 'Root item',
    description: 'Insert the same Home step before the page path.',
    expectedBehavior: 'Switch the root between text, icon, both and hidden.',
    controls: [
      {
        name: 'root',
        label: 'Root style',
        type: 'select',
        default: 'both',
        options: ['none', 'text', 'icon', 'both'].map((value) => ({
          value,
          label: value,
        })),
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'root, rootLabel, rootHref, hideRootAtFirstLevel',
        description: 'Insert the same Home step before the page path.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Guides' }],
  (trail, values) => {
    trail.items = [
      { label: 'Guides', href: '#guides' },
      { label: 'Installation' },
    ];
    const root = values.root;
    trail.root =
      root === 'text' || root === 'icon' || root === 'both' ? root : 'none';
    trail.rootHref = '#home';
  },
);
