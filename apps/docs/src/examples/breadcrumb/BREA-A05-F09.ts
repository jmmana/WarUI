import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A05-F09',
    title: 'Item context menu',
    description:
      'A right click on a step opens a menu of actions and reports the choice.',
    expectedBehavior: 'The menu appears and each action is reported.',
    controls: [
      {
        name: 'actions',
        label: 'Actions',
        type: 'select',
        default: 'default',
        options: [
          { value: 'default', label: 'default' },
          { value: 'minimal', label: 'minimal' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'contextMenu, menuItems',
        description:
          'A right click on a step opens a menu of actions and reports the choice.',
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
    trail.contextMenu = true;
    trail.menuItems =
      values.actions === 'minimal'
        ? [{ id: 'open', label: 'Open' }]
        : [
            { id: 'open', label: 'Open' },
            { id: 'copy', label: 'Copy link' },
            { id: 'pin', label: 'Pin' },
          ];
    trail.addEventListener('war-breadcrumb-menu-action', (event) =>
      write(
        `war-breadcrumb-menu-action ${String((event as CustomEvent<Record<string, unknown>>).detail.action)}`,
      ),
    );
  },
);
