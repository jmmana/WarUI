import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A11-F03',
    title: 'Large menus',
    description: 'Only the visible part of a long menu is rendered.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      {
        name: 'count',
        label: 'Entries',
        type: 'range',
        default: 5000,
        min: 100,
        max: 20000,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'virtualizeMenu, menuItemHeight',
        description: 'Only the visible part of a long menu is rendered.',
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
    trail.siblingsMenu = true;
    trail.splitItems = true;
    trail.virtualizeMenu = true;
    trail.menuItemHeight = 32;
    trail.items = [
      {
        label: 'Folder',
        href: '#f',
        siblings: Array.from({ length: Number(values.count) }, (_, i) => ({
          label: `Entry ${i}`,
          href: `#e${i}`,
        })),
      },
      { label: 'Page' },
    ];
    show(
      () => `entries=${values.count}; open the menu: only visible rows render`,
    );
  },
);
