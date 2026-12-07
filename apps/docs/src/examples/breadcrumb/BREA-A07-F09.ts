import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A07-F09',
    title: 'Menu keyboard patterns',
    description:
      'Arrow keys move through menu entries, letters jump ahead and Escape returns focus.',
    expectedBehavior:
      'Keys move through entries and Escape returns focus to the item.',
    controls: [
      {
        name: 'typeahead',
        label: 'Type-ahead',
        type: 'checkbox',
        default: true,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'menuKeys, typeAhead',
        description:
          'Arrow keys move through menu entries, letters jump ahead and Escape returns focus.',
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
    trail.items = [
      {
        label: 'Home',
        href: '#home',
        siblings: [
          { label: 'Apples', href: '#a' },
          { label: 'Bananas', href: '#b' },
          { label: 'Cherries', href: '#c' },
        ],
      },
      { label: 'End' },
    ];
    trail.siblingsMenu = true;
    trail.splitItems = true;
    trail.typeAhead = values.typeahead === true;
    const keys: string[] = [];
    void trail.updateComplete.then(() =>
      trail.shadowRoot?.addEventListener('keydown', (event) => {
        keys.push((event as KeyboardEvent).key);
        out.textContent = `Keys: ${keys.slice(-8).join(' ')}`;
      }),
    );
  },
);
