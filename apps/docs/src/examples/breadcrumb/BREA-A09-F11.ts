import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A09-F11',
    title: 'Text expansion and truncation',
    description: 'Long translated labels truncate or wrap.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      {
        name: 'wrap',
        label: 'Wrap',
        type: 'select',
        default: 'wrap',
        options: [
          { value: 'truncate', label: 'truncate' },
          { value: 'wrap', label: 'wrap' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'itemMaxWidth, labelWrap',
        description: 'Long translated labels truncate or wrap.',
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
    trail.items = [
      {
        label: 'Gesch\u00e4ftsbedingungen und Datenschutzerkl\u00e4rung',
        href: '#a',
      },
      { label: 'Zusammenfassung' },
    ];
    trail.itemMaxWidth = '8em';
    trail.labelWrap = String(values.wrap) as 'wrap';
    show(() => `labelWrap=${trail.labelWrap}`);
  },
);
