import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A05-F03',
    title: 'Searchable menu',
    description:
      'A long menu can be filtered by typing, and matches are highlighted.',
    expectedBehavior: 'Typing narrows the list and highlights the matches.',
    controls: [
      { name: 'search', label: 'Search', type: 'checkbox', default: true },
      {
        name: 'placeholder',
        label: 'Placeholder',
        type: 'text',
        default: 'Filter shoes',
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'menuSearch, searchPlaceholder',
        description:
          'A long menu can be filtered by typing, and matches are highlighted.',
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
    trail.childrenMenu = true;
    trail.menuSearch = values.search === true;
    trail.searchPlaceholder = String(values.placeholder);
  },
);
