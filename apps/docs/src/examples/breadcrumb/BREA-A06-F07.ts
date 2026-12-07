import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A06-F07',
    title: 'Local interaction hooks',
    description:
      'Every interaction is reported to hooks and to one inspector event.',
    expectedBehavior:
      'Each interaction appears in the inspector with its details.',
    controls: [
      { name: 'hooks', label: 'Hooks on', type: 'checkbox', default: true },
    ],
    api: [
      {
        kind: 'property',
        name: 'hooks, interaction',
        description:
          'Every interaction is reported to hooks and to one inspector event.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Docs' }],
  (trail, values) => {
    trail.items = [
      { label: 'Home', href: '#home' },
      { label: 'Shop', href: '#shop' },
      { label: 'Shoes', href: '#shoes' },
    ];
    const out = document.createElement('output');
    out.style.cssText =
      'display:block;font-family:monospace;font-size:0.8em;white-space:pre-wrap';
    out.textContent = 'Output: empty';
    queueMicrotask(() => trail.after(out));
    trail.interceptLinks = true;
    trail.interaction = values.hooks === true;
    trail.hooks =
      values.hooks === true
        ? { 'breadcrumb-navigate': () => undefined }
        : undefined;
    trail.addEventListener('war-breadcrumb-interaction', (event) => {
      out.textContent =
        `${JSON.stringify((event as CustomEvent<{ type: string }>).detail.type)}\n${out.textContent === 'Output: empty' ? '' : out.textContent}`.trim();
    });
  },
);
