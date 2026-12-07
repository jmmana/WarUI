import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A06-F10',
    title: 'Data-source adapters',
    description: 'Adapters turn different sources into a valid trail.',
    expectedBehavior: 'Each source produces a valid trail.',
    controls: [
      {
        name: 'source',
        label: 'Source',
        type: 'select',
        default: 'url',
        options: [
          { value: 'url', label: 'url' },
          { value: 'list', label: 'list' },
          { value: 'json-ld', label: 'json-ld' },
          { value: 'tree', label: 'tree' },
          { value: 'filesystem', label: 'filesystem' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'adapter, registerAdapter()',
        description: 'Adapters turn different sources into a valid trail.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Docs' }],
  (trail, values) => {
    const samples: Record<string, unknown> = {
      url: '/shop/shoes/trail-shoes',
      list: [{ name: 'Home', url: '#home' }, 'Shop', { title: 'Shoes' }],
      'json-ld': {
        itemListElement: [
          { position: 1, name: 'Home' },
          { position: 2, name: 'Shop' },
        ],
      },
      tree: {
        nodes: [
          { id: 1, label: 'Root' },
          { id: 2, label: 'Child', parentId: 1 },
        ],
        current: 2,
      },
      filesystem: 'Users\\ada\\docs',
    };
    trail.adapter = String(values.source);
    trail.data = samples[String(values.source)];
  },
);
