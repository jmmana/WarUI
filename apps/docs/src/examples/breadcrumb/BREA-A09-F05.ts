import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A09-F05',
    title: 'Bidirectional text in labels',
    description: 'Label direction is set or detected.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      { name: 'auto', label: 'Auto detect', type: 'checkbox', default: true },
    ],
    api: [
      {
        kind: 'property',
        name: 'labelDir, autoDetectDir',
        description: 'Label direction is set or detected.',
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
      { label: 'Home', href: '#home' },
      { label: '\u05e9\u05dc\u05d5\u05dd' },
    ];
    trail.autoDetectDir = values.auto !== false;
    show(() =>
      [...(trail.shadowRoot?.querySelectorAll('ol [part=label], ol a') ?? [])]
        .map((e) => `${e.textContent}:${e.getAttribute('dir')}`)
        .join('  '),
    );
  },
);
