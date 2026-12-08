import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A05-F11',
    title: 'Split item',
    description: 'The label navigates and a separate arrow opens the menu.',
    expectedBehavior:
      'Clicking the label navigates and the arrow opens the menu.',
    controls: [
      { name: 'split', label: 'Split', type: 'checkbox', default: true },
    ],
    api: [
      {
        kind: 'property',
        name: 'splitItems',
        description: 'The label navigates and a separate arrow opens the menu.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Docs' }],
  (trail, values) => {
    trail.items = [
      {
        label: 'Home',
        href: '#home',
        siblings: [
          { label: 'Home', href: '#home' },
          { label: 'Blog', href: '#blog' },
          { label: 'Shop', href: '#shop' },
        ],
      },
      {
        label: 'Products',
        href: '#products',
        siblings: [
          { label: 'Products', href: '#products' },
          { label: 'Services', href: '#services' },
          { label: 'Support', href: '#support' },
        ],
      },
      {
        label: 'Footwear',
        children: [
          { label: 'Trail shoes', href: '#trail' },
          { label: 'Road shoes', href: '#road' },
          { label: 'Sandals', href: '#sandals' },
          { label: 'Boots', href: '#boots' },
        ],
      },
    ];
    trail.siblingsMenu = true;
    trail.splitItems = values.split === true;
  },
);
