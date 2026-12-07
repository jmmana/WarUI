import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A03-F03',
    title: 'Expand in place',
    description:
      'Activating the ellipsis shows the full trail and reports the change.',
    expectedBehavior: 'The full trail appears and the event is logged.',
    controls: [
      { name: 'expanded', label: 'Expanded', type: 'checkbox', default: false },
    ],
    api: [
      {
        kind: 'property',
        name: 'expanded, war-breadcrumb-expand-change',
        description:
          'Activating the ellipsis shows the full trail and reports the change.',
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
    trail.expanded = values.expanded === true;
    queueMicrotask(() => {
      const log = document.createElement('output');
      log.style.cssText = 'display:block;font-family:monospace;font-size:0.8em';
      log.textContent = 'Event: none';
      trail.after(log);
      trail.addEventListener('war-breadcrumb-expand-change', (event) => {
        log.textContent = `war-breadcrumb-expand-change ${JSON.stringify((event as CustomEvent).detail)}`;
      });
    });
  },
);
