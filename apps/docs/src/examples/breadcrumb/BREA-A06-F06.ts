import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A06-F06',
    title: 'Tree synchronisation',
    description: 'A trail and a tree share the selection.',
    expectedBehavior: 'Choosing in the tree changes the trail and the reverse.',
    controls: [
      { name: 'link', label: 'Link on', type: 'checkbox', default: true },
    ],
    api: [
      {
        kind: 'property',
        name: 'linkGroup, syncSelection',
        description: 'A trail and a tree share the selection.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Docs' }],
  (trail, values) => {
    trail.tree = [
      { id: 'shop', label: 'Shop' },
      { id: 'shoes', label: 'Shoes', parentId: 'shop' },
      { id: 'trail', label: 'Trail shoes', parentId: 'shoes' },
      { id: 'boots', label: 'Boots', parentId: 'shoes' },
    ];
    trail.currentId = 'trail';
    trail.linkGroup = 'tree-demo';
    trail.syncSelection = values.link === true;
    trail.interceptLinks = true;
    queueMicrotask(() => {
      const tree = document.createElement('div');
      for (const [id, label] of [
        ['shop', 'Shop'],
        ['shoes', 'Shoes'],
        ['trail', 'Trail shoes'],
        ['boots', 'Boots'],
      ] as const) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.addEventListener('click', () => {
          if (values.link === true) trail.currentId = id;
        });
        tree.append(button);
      }
      trail.after(tree);
    });
  },
);
