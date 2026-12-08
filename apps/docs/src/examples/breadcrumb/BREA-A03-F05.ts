import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A03-F05',
    title: 'Responsive collapsing',
    description: 'Steps collapse and return as the container width changes.',
    expectedBehavior: 'Items collapse and return as the box changes.',
    controls: [
      {
        name: 'width',
        label: 'Width (px)',
        type: 'number',
        default: 360,
        min: 120,
        max: 900,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'responsive, war-breadcrumb-collapse-change',
        description:
          'Steps collapse and return as the container width changes.',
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
    trail.responsive = true;
    queueMicrotask(() => {
      const box = document.createElement('div');
      box.style.cssText = `inline-size:${Number(values.width)}px;border:1px dashed currentColor;padding:0.25rem;overflow:hidden`;
      trail.replaceWith(box);
      box.append(trail);
    });
    trail.containerWidth = Number(values.width);
    queueMicrotask(() => {
      const log = document.createElement('output');
      log.style.cssText = 'display:block;font-family:monospace;font-size:0.8em';
      log.textContent = 'Event: none';
      trail.after(log);
      trail.addEventListener('war-breadcrumb-collapse-change', (event) => {
        log.textContent = `war-breadcrumb-collapse-change ${JSON.stringify((event as CustomEvent).detail)}`;
      });
    });
  },
);
