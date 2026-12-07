import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A03-F04',
    title: 'Overflow menu',
    description: 'The hidden steps open in a menu of links.',
    expectedBehavior: 'The menu lists the hidden steps and each link works.',
    controls: [
      {
        name: 'mode',
        label: 'Overflow mode',
        type: 'select',
        default: 'menu',
        options: [
          { value: 'ellipsis', label: 'ellipsis' },
          { value: 'menu', label: 'menu' },
        ],
      },
      {
        name: 'placement',
        label: 'Menu placement',
        type: 'select',
        default: 'bottom-start',
        options: [
          { value: 'bottom-start', label: 'bottom-start' },
          { value: 'bottom-end', label: 'bottom-end' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'overflowMode, menuPlacement',
        description: 'The hidden steps open in a menu of links.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Docs' }],
  (trail, values) => {
    trail.items = [
      { label: 'Home', href: '#home' },
      { label: 'Products', href: '#products' },
      { label: 'Outdoor', href: '#outdoor' },
      { label: 'Footwear', href: '#footwear' },
      { label: 'Trail shoes', href: '#trail' },
      { label: 'Waterproof', href: '#water' },
      { label: 'Model X200' },
    ];
    trail.maxItems = 4;
    trail.overflowMode = String(values.mode) as 'menu';
    trail.menuPlacement = String(values.placement) as 'bottom-start';
  },
);
