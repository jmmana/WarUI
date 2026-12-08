import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A03-F12',
    title: 'Horizontal scroll mode',
    description:
      'A long trail scrolls in a narrow box and keeps the current step in view.',
    expectedBehavior:
      'The trail scrolls and the current step is brought into view.',
    controls: [
      {
        name: 'mode',
        label: 'Mode',
        type: 'select',
        default: 'scroll',
        options: [
          { value: 'ellipsis', label: 'ellipsis' },
          { value: 'scroll', label: 'scroll' },
        ],
      },
      {
        name: 'width',
        label: 'Width (px)',
        type: 'number',
        default: 280,
        min: 160,
        max: 600,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'overflowMode, scrollToCurrent',
        description:
          'A long trail scrolls in a narrow box and keeps the current step in view.',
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
    trail.overflowMode = String(values.mode) as 'scroll';
    trail.scrollToCurrent = true;
    trail.maxItems = 3;
    queueMicrotask(() => {
      const box = document.createElement('div');
      box.style.cssText = `inline-size:${Number(values.width)}px;border:1px dashed currentColor;padding:0.25rem;overflow:hidden`;
      trail.replaceWith(box);
      box.append(trail);
    });
    trail.containerWidth = Number(values.width);
  },
);
