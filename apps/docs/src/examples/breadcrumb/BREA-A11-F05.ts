import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A11-F05',
    title: 'Memory management and disposal',
    description: 'dispose() releases listeners and caches.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      { name: 'dispose', label: 'Dispose', type: 'checkbox', default: false },
    ],
    api: [
      {
        kind: 'property',
        name: 'dispose(), memoryStats',
        description: 'dispose() releases listeners and caches.',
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
    trail.measure('Home');
    void trail.updateComplete.then(() => {
      if (values.dispose) trail.dispose();
      show(() => JSON.stringify(trail.memoryStats));
    });
    show(() => 'ready');
  },
);
