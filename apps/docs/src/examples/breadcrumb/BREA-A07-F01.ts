import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A07-F01',
    title: 'Navigation landmark with a name',
    description: 'The trail is a navigation landmark with an accessible name.',
    expectedBehavior:
      'The inspector lists the trail as a named navigation region.',
    controls: [
      {
        name: 'label',
        label: 'Label text',
        type: 'text',
        default: 'You are here',
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'label, labelledBy, landmark',
        description:
          'The trail is a navigation landmark with an accessible name.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Docs' }],
  (trail, values) => {
    trail.items = [
      { label: 'Home', href: '#home' },
      { label: 'Shop', href: '#shop' },
      { label: 'Shoes', href: '#shoes' },
      { label: 'Trail shoes', href: '#trail' },
      { label: 'Model X200' },
    ];
    const out = document.createElement('output');
    out.style.cssText =
      'display:block;font-family:monospace;font-size:0.8em;white-space:pre-wrap';
    out.textContent = 'Inspector: loading';
    queueMicrotask(() => trail.after(out));
    const inspect = (render: (root: ShadowRoot) => string) =>
      void trail.updateComplete.then(() => {
        out.textContent = `Inspector\n${render(trail.shadowRoot as ShadowRoot)}`;
      });
    trail.label = String(values.label);
    inspect((root) => {
      const nav = root.querySelector('nav');
      return `navigation name: "${nav?.getAttribute('aria-label') ?? ''}"`;
    });
  },
);
