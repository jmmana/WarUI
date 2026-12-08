import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A04-F03',
    title: 'Modifier keys and new tabs',
    description:
      'Plain clicks follow the setting; Ctrl, Cmd and Shift clicks open as the browser does.',
    expectedBehavior:
      'Modified clicks open new tabs and plain clicks follow the target.',
    controls: [
      {
        name: 'target',
        label: 'Target',
        type: 'select',
        default: '',
        options: [
          { value: '', label: '' },
          { value: '_self', label: '_self' },
          { value: '_blank', label: '_blank' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'target, openInNewTab',
        description:
          'Plain clicks follow the setting; Ctrl, Cmd and Shift clicks open as the browser does.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Docs' }],
  (trail, values) => {
    trail.items = [
      { label: 'Home', href: '#home' },
      { label: 'Products', href: '#products' },
      { label: 'Footwear', href: '#footwear' },
      { label: 'Trail shoes' },
    ];
    trail.target = String(values.target);
    trail.items = trail.items.map((item) => ({
      ...item,
      href: item.href ? `https://example.org/${item.href.slice(1)}` : undefined,
    }));
  },
);
