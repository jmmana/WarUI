import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A03-F11',
    title: 'Maximum items by breakpoint',
    description: 'The limit changes as the width crosses a breakpoint.',
    expectedBehavior:
      'The number of visible steps changes as the width crosses a breakpoint.',
    controls: [
      {
        name: 'width',
        label: 'Width (px)',
        type: 'number',
        default: 500,
        min: 200,
        max: 1200,
      },
      {
        name: 'small',
        label: 'Limit below 600',
        type: 'number',
        default: 3,
        min: 2,
        max: 7,
      },
      {
        name: 'large',
        label: 'Limit from 600',
        type: 'number',
        default: 6,
        min: 2,
        max: 7,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'maxItemsByBreakpoint',
        description: 'The limit changes as the width crosses a breakpoint.',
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
    trail.maxItemsByBreakpoint = {
      0: Number(values.small),
      600: Number(values.large),
    };
    queueMicrotask(() => {
      const box = document.createElement('div');
      box.style.cssText = `inline-size:${Number(values.width)}px;border:1px dashed currentColor;padding:0.25rem;overflow:hidden`;
      trail.replaceWith(box);
      box.append(trail);
    });
    trail.containerWidth = Number(values.width);
  },
);
