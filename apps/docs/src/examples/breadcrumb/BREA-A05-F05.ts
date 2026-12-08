import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A05-F05',
    title: 'Editable path mode',
    description:
      'The trail turns into a text field; Enter reports the new path.',
    expectedBehavior:
      'Clicking Edit switches to text editing and Enter reports the path.',
    controls: [
      { name: 'editable', label: 'Editable', type: 'checkbox', default: true },
    ],
    api: [
      {
        kind: 'property',
        name: 'editable, war-breadcrumb-path-change',
        description:
          'The trail turns into a text field; Enter reports the new path.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Docs' }],
  (trail, values) => {
    trail.items = [
      {
        label: 'Home',
        href: '#home',
        siblings: [
          { label: 'Home', href: '#home' },
          { label: 'Blog', href: '#blog' },
          { label: 'Shop', href: '#shop' },
        ],
      },
      {
        label: 'Products',
        href: '#products',
        siblings: [
          { label: 'Products', href: '#products' },
          { label: 'Services', href: '#services' },
          { label: 'Support', href: '#support' },
        ],
      },
      {
        label: 'Footwear',
        children: [
          { label: 'Trail shoes', href: '#trail' },
          { label: 'Road shoes', href: '#road' },
          { label: 'Sandals', href: '#sandals' },
          { label: 'Boots', href: '#boots' },
        ],
      },
    ];
    const log = document.createElement('output');
    log.style.cssText =
      'display:block;font-family:monospace;font-size:0.8em;white-space:pre-wrap';
    log.textContent = 'Log: empty';
    const write = (line: string) => {
      log.textContent =
        `${line}\n${log.textContent === 'Log: empty' ? '' : log.textContent}`.trim();
    };
    queueMicrotask(() => trail.after(log));
    trail.editable = values.editable === true;
    trail.addEventListener('war-breadcrumb-path-change', (event) =>
      write(
        `war-breadcrumb-path-change ${String((event as CustomEvent<Record<string, unknown>>).detail.path)}`,
      ),
    );
  },
);
