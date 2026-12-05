import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A01-F04',
    title: 'Item icons',
    description:
      'Position an icon beside the Home label or use the icon alone.',
    expectedBehavior:
      'The icon moves before or after the label. Icon-only retains the link name.',
    controls: [
      {
        name: 'after',
        label: 'Icon after the label',
        type: 'checkbox',
        default: false,
      },
      { name: 'only', label: 'Icon only', type: 'checkbox', default: false },
    ],
    api: [
      {
        kind: 'property',
        name: 'icon, iconPosition, iconOnly',
        description:
          'Position an icon beside the Home label or use the icon alone.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Guides' }],
  (trail, values) => {
    const icon = trail.ownerDocument.createElement('strong');
    icon.textContent = '⌂';
    trail.items = [
      {
        label: 'Home',
        href: '#home',
        icon,
        iconPosition: values.after ? 'after' : 'before',
        iconOnly: values.only === true,
      },
      { label: 'Guides' },
    ];
  },
);
