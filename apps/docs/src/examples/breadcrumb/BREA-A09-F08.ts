import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A09-F08',
    title: 'Numbering systems',
    description: 'Badges use the chosen numbering system.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      {
        name: 'system',
        label: 'System',
        type: 'select',
        default: 'arab',
        options: [
          { value: 'latn', label: 'latn' },
          { value: 'arab', label: 'arab' },
          { value: 'deva', label: 'deva' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'numberingSystem',
        description: 'Badges use the chosen numbering system.',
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
      { label: 'Inbox', href: '#i', badge: 1234 },
      { label: 'Today' },
    ];
    trail.numberingSystem = String(values.system);
    show(
      () =>
        `badge=${trail.shadowRoot?.querySelector('[part=badge]')?.textContent}`,
    );
  },
);
