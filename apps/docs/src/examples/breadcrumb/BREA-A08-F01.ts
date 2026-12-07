import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A08-F01',
    title: 'Design token set',
    description:
      'Every visual property is a named token with a documented default.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      {
        name: 'token',
        label: 'Token',
        type: 'select',
        default: 'link-color',
        options: [
          { value: 'link-color', label: 'link-color' },
          { value: 'separator-color', label: 'separator-color' },
          { value: 'font-size', label: 'font-size' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'tokens, getToken()',
        description:
          'Every visual property is a named token with a documented default.',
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
    trail.tokens = {
      [String(values.token)]:
        values.token === 'font-size' ? '18px' : 'var(--war-color-info)',
    };
    show(
      () =>
        `${values.token} = ${trail.getToken(String(values.token))}\nunknown = ${trail.getToken('bogus')}`,
    );
  },
);
