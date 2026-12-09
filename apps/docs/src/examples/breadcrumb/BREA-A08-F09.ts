import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A08-F09',
    title: 'Scoped themes per instance',
    description: 'Each trail keeps its own theme.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      {
        name: 'second',
        label: 'Second trail dark',
        type: 'checkbox',
        default: true,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'theme',
        description: 'Each trail keeps its own theme.',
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
    trail.theme = 'light';
    const other = document.createElement('war-breadcrumb');
    other.items = trail.items;
    other.theme = values.second === false ? 'light' : 'dark';
    queueMicrotask(() => trail.after(other));
    show(() => `first=${trail.theme} second=${other.theme}`);
  },
);
