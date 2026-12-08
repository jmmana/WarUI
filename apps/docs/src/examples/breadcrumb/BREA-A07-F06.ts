import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A07-F06',
    title: 'Focus management on expand',
    description:
      'Focus lands on a chosen element after the trail expands or collapses.',
    expectedBehavior: 'Focus lands on the chosen element after each change.',
    controls: [
      {
        name: 'target',
        label: 'Focus target',
        type: 'select',
        default: 'first-hidden',
        options: [
          { value: 'first-hidden', label: 'first-hidden' },
          { value: 'current', label: 'current' },
          { value: 'none', label: 'none' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'focusOnExpand, focusOnCollapse',
        description:
          'Focus lands on a chosen element after the trail expands or collapses.',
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
    trail.maxItems = 3;
    trail.focusOnExpand = String(values.target) as 'current';
    trail.addEventListener('war-breadcrumb-expand-change', () => {
      setTimeout(() => {
        out.textContent = `Focused: ${trail.shadowRoot?.activeElement?.textContent?.trim() ?? 'nothing'}`;
      }, 50);
    });
    queueMicrotask(() => {
      const back = document.createElement('button');
      back.type = 'button';
      back.textContent = 'Collapse again';
      back.addEventListener('click', () => trail.collapseTrail());
      trail.before(back);
    });
  },
);
