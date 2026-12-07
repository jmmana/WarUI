import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A05-F12',
    title: 'Keyboard shortcuts',
    description:
      'Shortcut keys edit, copy and open menus, and a help list shows them.',
    expectedBehavior: 'The keys perform their actions and the help lists them.',
    controls: [
      {
        name: 'set',
        label: 'Shortcut set',
        type: 'select',
        default: 'all',
        options: [
          { value: 'all', label: 'all' },
          { value: 'help only', label: 'help only' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'shortcuts, shortcutHelp',
        description:
          'Shortcut keys edit, copy and open menus, and a help list shows them.',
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
    trail.editable = true;
    trail.shortcuts = values.set === 'all';
    trail.shortcutHelp = true;
    trail.copyButton = true;
  },
);
