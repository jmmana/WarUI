import { WarBreadcrumb } from '@warlockcode/warui';
import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A10-F12',
    title: 'Packaging, tree-shaking and CDN use',
    description:
      'Importing the package registers the element; the class can be used alone.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      { name: 'cdn', label: 'CDN build', type: 'checkbox', default: false },
    ],
    api: [
      {
        kind: 'property',
        name: 'import, sideEffects, /cdn',
        description:
          'Importing the package registers the element; the class can be used alone.',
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
    show(
      () =>
        `tokens: ${WarBreadcrumb.tokenNames.length} defined=${customElements.get('war-breadcrumb') !== undefined}`,
    );
  },
);
