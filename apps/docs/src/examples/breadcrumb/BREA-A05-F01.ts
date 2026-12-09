import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A05-F01',
    title: 'Sibling dropdown',
    description:
      'An arrow next to a step opens the sibling pages; choosing one navigates.',
    expectedBehavior:
      'The arrow opens the siblings and choosing one navigates.',
    controls: [
      { name: 'dropdown', label: 'Dropdown', type: 'checkbox', default: true },
    ],
    api: [
      {
        kind: 'property',
        name: 'siblings, siblingsMenu',
        description:
          'An arrow next to a step opens the sibling pages; choosing one navigates.',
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
    trail.siblingsMenu = values.dropdown === true;
    trail.splitItems = true;
    trail.interceptLinks = true;
    trail.router = (href) => write(`router ${href}`);
  },
);
