import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A05-F06',
    title: 'Path typeahead',
    description:
      'Suggestions appear while typing and Tab completes the first one.',
    expectedBehavior: 'Suggestions appear as you type and Tab completes them.',
    controls: [
      {
        name: 'source',
        label: 'Suggestion source',
        type: 'select',
        default: 'static',
        options: [
          { value: 'static', label: 'static' },
          { value: 'function', label: 'function' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'suggest, suggestions',
        description:
          'Suggestions appear while typing and Tab completes the first one.',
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
    trail.editable = true;
    const paths = [
      'Home/Products/Footwear/Trail shoes',
      'Home/Products/Footwear/Boots',
      'Home/Products/Services',
    ];
    if (values.source === 'static') trail.suggestions = paths;
    else
      trail.suggest = async (text) =>
        paths.filter((path) =>
          path.toLowerCase().startsWith(text.toLowerCase()),
        );
  },
);
