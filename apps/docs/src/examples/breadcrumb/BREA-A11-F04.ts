import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A11-F04',
    title: 'Cached label resolution',
    description:
      'Resolved labels expire and pending requests can be cancelled.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      {
        name: 'cancel',
        label: 'Cancel pending',
        type: 'checkbox',
        default: false,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'labelCache, cacheTtl, cancelPending()',
        description:
          'Resolved labels expire and pending requests can be cancelled.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Docs' }],
  (trail, values) => {
    trail.items = [
      { label: 'Home', href: '#home', id: 'home' },
      { label: 'Shop', href: '#shop', id: 'shop' },
      { label: 'Shoes' },
    ];
    const out = document.createElement('output');
    out.style.cssText =
      'display:block;font-family:monospace;font-size:0.8em;white-space:pre-wrap';
    queueMicrotask(() => trail.after(out));
    const show = (text: () => string) =>
      void trail.updateComplete.then(() => {
        out.textContent = `Inspector\n${text()}`;
      });
    trail.items = [{ label: '', id: 'a' }, { label: 'Leaf' }];
    trail.cacheTtl = 1000;
    trail.labelResolver = () =>
      new Promise((resolve) => setTimeout(() => resolve('Resolved'), 500));
    void trail.updateComplete.then(() => {
      if (values.cancel) trail.cancelPending();
      show(() => `pending=${trail.memoryStats.pending}`);
    });
    show(() => 'resolving');
  },
);
