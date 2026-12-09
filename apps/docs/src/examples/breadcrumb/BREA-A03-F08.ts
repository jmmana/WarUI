import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A03-F08',
    title: 'Mobile back link',
    description:
      'Below the breakpoint the trail shows only the link to the parent.',
    expectedBehavior: 'Below the breakpoint only the parent link is shown.',
    controls: [
      {
        name: 'width',
        label: 'Width (px)',
        type: 'number',
        default: 320,
        min: 200,
        max: 700,
      },
      {
        name: 'breakpoint',
        label: 'Breakpoint (px)',
        type: 'number',
        default: 480,
        min: 240,
        max: 640,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'mobileMode, breakpoint',
        description:
          'Below the breakpoint the trail shows only the link to the parent.',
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
    trail.mobileMode = 'back';
    trail.breakpoint = Number(values.breakpoint);
    queueMicrotask(() => {
      const box = document.createElement('div');
      box.style.cssText = `inline-size:${Number(values.width)}px;border:1px dashed currentColor;padding:0.25rem;overflow:hidden`;
      trail.replaceWith(box);
      box.append(trail);
    });
    trail.containerWidth = Number(values.width);
  },
);
