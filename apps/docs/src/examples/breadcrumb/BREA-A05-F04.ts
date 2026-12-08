import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A05-F04',
    title: 'Lazy-loaded menu items',
    description:
      'The menu loads its entries on demand and shows a loading state first.',
    expectedBehavior:
      'The menu opens with a loading message and then the items or an error.',
    controls: [
      {
        name: 'latency',
        label: 'Latency (ms)',
        type: 'number',
        default: 800,
        min: 0,
        max: 3000,
      },
      { name: 'fail', label: 'Fail', type: 'checkbox', default: false },
    ],
    api: [
      {
        kind: 'property',
        name: 'loadItems, war-breadcrumb-load-error',
        description:
          'The menu loads its entries on demand and shows a loading state first.',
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
    trail.childrenMenu = true;
    trail.loadItems = async () => {
      await new Promise((resolve) =>
        setTimeout(resolve, Number(values.latency)),
      );
      if (values.fail === true) throw new Error('offline');
      return [
        { label: 'Loaded entry A', href: '#a' },
        { label: 'Loaded entry B', href: '#b' },
      ];
    };
    trail.addEventListener('war-breadcrumb-load-error', (event) =>
      write(
        `war-breadcrumb-load-error ${JSON.stringify((event as CustomEvent<Record<string, unknown>>).detail.kind)}`,
      ),
    );
  },
);
