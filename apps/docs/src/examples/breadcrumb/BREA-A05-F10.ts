import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A05-F10',
    title: 'Bookmarks and favourites',
    description:
      'A star saves the current path and a menu lists the saved ones.',
    expectedBehavior:
      'Starring adds the path to the menu and choosing it navigates.',
    controls: [
      {
        name: 'favorites',
        label: 'Favourites button',
        type: 'checkbox',
        default: true,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'favorites, addFavorite()',
        description:
          'A star saves the current path and a menu lists the saved ones.',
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
    trail.favoriteButton = values.favorites === true;
    trail.favorites = [{ label: 'Home/Products', href: '#products' }];
    trail.addEventListener('war-breadcrumb-favorite-change', (event) =>
      write(
        `war-breadcrumb-favorite-change ${String(((event as CustomEvent<Record<string, unknown>>).detail.favorites as unknown[]).length)}`,
      ),
    );
  },
);
