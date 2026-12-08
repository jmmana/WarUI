import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A07-F04',
    title: 'Keyboard operation',
    description: 'Tab visits each link once; arrow keys can rove between them.',
    expectedBehavior: 'Tab visits each link once and the log shows the order.',
    controls: [
      {
        name: 'keyboard',
        label: 'Keyboard',
        type: 'select',
        default: 'tab',
        options: [
          { value: 'tab', label: 'tab' },
          { value: 'roving', label: 'roving' },
        ],
      },
      {
        name: 'menu',
        label: 'Collapsed (menu open)',
        type: 'checkbox',
        default: false,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'tabOrder, keyboard',
        description:
          'Tab visits each link once; arrow keys can rove between them.',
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
    trail.keyboard = String(values.keyboard) as 'tab';
    trail.maxItems = values.menu === true ? 3 : 0;
    const order: string[] = [];
    void trail.updateComplete.then(() =>
      trail.shadowRoot?.addEventListener('focusin', (event) => {
        order.push((event.target as HTMLElement).textContent?.trim() ?? '');
        out.textContent = `Focus order: ${order.join(' > ')}`;
      }),
    );
  },
);
