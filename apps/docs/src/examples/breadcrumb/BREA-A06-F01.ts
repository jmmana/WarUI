import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A06-F01',
    title: 'Structured data markup',
    description:
      'The trail can describe itself as a schema.org BreadcrumbList.',
    expectedBehavior:
      'The preview shows markup that matches the visible steps.',
    controls: [
      {
        name: 'data',
        label: 'Structured data',
        type: 'checkbox',
        default: true,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'structuredData, jsonLd, getStructuredData()',
        description:
          'The trail can describe itself as a schema.org BreadcrumbList.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Docs' }],
  (trail, values) => {
    trail.items = [
      { label: 'Home', href: '#home' },
      { label: 'Shop', href: '#shop' },
      { label: 'Shoes', href: '#shoes' },
    ];
    const out = document.createElement('output');
    out.style.cssText =
      'display:block;font-family:monospace;font-size:0.8em;white-space:pre-wrap';
    out.textContent = 'Output: empty';
    queueMicrotask(() => trail.after(out));
    trail.jsonLd = values.data === true;
    void trail.updateComplete.then(() => {
      out.textContent =
        values.data === true
          ? JSON.stringify(trail.getStructuredData(), null, 2)
          : 'Structured data off';
    });
  },
);
