import { afterEach, expect, test } from 'vitest';
import { WarBreadcrumb, type WarBreadcrumbItem } from './war-breadcrumb.js';

async function mount(items: readonly WarBreadcrumbItem[]) {
  const breadcrumb = new WarBreadcrumb();
  breadcrumb.items = items;
  document.body.append(breadcrumb);
  await breadcrumb.updateComplete;
  return breadcrumb;
}

afterEach(() => document.body.replaceChildren());

test('BREA-A01-F01 renders a labelled navigation landmark and an ordered list', async () => {
  const breadcrumb = await mount([
    { label: 'Home', href: '/' },
    { label: 'Guides' },
    { label: 'Guides' },
  ]);
  const landmark = breadcrumb.shadowRoot!.querySelector('nav')!;
  expect(landmark.getAttribute('aria-label')).toBe('Breadcrumb');
  expect(
    [...landmark.querySelectorAll('ol > li > :is(a, [part="label"])')].map(
      (element) => element.textContent,
    ),
  ).toEqual(['Home', 'Guides', 'Guides']);
  expect(landmark.querySelector('a')?.getAttribute('href')).toBe('/');
});

test('BREA-A01-F01 renders labels as literal text and rejects unsafe link schemes', async () => {
  const label = '<img src="invalid" alt="unexpected">';
  const breadcrumb = await mount([{ label, href: 'javascript:alert(1)' }]);
  expect(
    breadcrumb.shadowRoot!.querySelector('[part="label"]')?.textContent,
  ).toBe(label);
  expect(breadcrumb.shadowRoot!.querySelector('img, a')).toBeNull();
});

test('BREA-A01-F01 updates an empty trail in place and supports clearing it', async () => {
  const breadcrumb = await mount([]);
  const list = breadcrumb.shadowRoot!.querySelector('ol')!;
  expect(list.children).toHaveLength(0);
  breadcrumb.items = [{ label: 'Installation' }];
  await breadcrumb.updateComplete;
  expect(breadcrumb.shadowRoot!.querySelector('ol')).toBe(list);
  expect(list.children).toHaveLength(1);
  expect(list.querySelector('li')?.textContent?.trim()).toBe('Installation');
  breadcrumb.items = [];
  await breadcrumb.updateComplete;
  expect(list.children).toHaveLength(0);
});

test('BREA-A01-F02 uses native links and protects new browsing contexts', async () => {
  const breadcrumb = await mount([
    { label: 'Guides', href: '/guides', target: '_blank', rel: 'noreferrer' },
    { label: 'Installation' },
  ]);
  const link = breadcrumb.shadowRoot!.querySelector('a')!;
  expect(link.getAttribute('href')).toBe('/guides');
  expect(link.target).toBe('_blank');
  expect(link.rel.split(' ')).toEqual(['noreferrer', 'noopener']);
  expect(link.tabIndex).toBe(0);
  const event = new MouseEvent('contextmenu', {
    bubbles: true,
    cancelable: true,
  });
  expect(link.dispatchEvent(event)).toBe(true);
  expect(breadcrumb.shadowRoot!.querySelectorAll('a')).toHaveLength(1);
});

test('BREA-A01-F03 moves the current marker, supporting links only by request', async () => {
  const breadcrumb = await mount([
    { label: 'Home', href: '/' },
    { label: 'Guides', href: '/guides' },
  ]);
  const root = breadcrumb.shadowRoot!;
  expect(root.querySelector('[aria-current="page"]')?.tagName).toBe('SPAN');
  breadcrumb.currentIndex = 0;
  breadcrumb.linkCurrent = true;
  await breadcrumb.updateComplete;
  expect(
    root.querySelector('a[aria-current="page"]')?.textContent?.trim(),
  ).toBe('Home');
  breadcrumb.currentIndex = -1;
  await breadcrumb.updateComplete;
  expect(root.querySelector('[aria-current]')).toBeNull();
});

test('BREA-A01-F04 positions custom markup and keeps the text of icon-only steps', async () => {
  const icon = document.createElement('strong');
  icon.textContent = '⌂';
  const breadcrumb = await mount([
    { label: 'Home', icon, iconOnly: true, iconPosition: 'after' },
  ]);
  const label = breadcrumb.shadowRoot!.querySelector('[part="label"] slot')!;
  expect(label.firstElementChild?.className).toBe('visually-hidden');
  expect(label.firstElementChild?.textContent).toBe('Home');
  expect(label.lastElementChild?.querySelector('strong')?.textContent).toBe(
    '⌂',
  );
  expect(label.lastElementChild?.getAttribute('aria-hidden')).toBe('true');
  breadcrumb.items = [{ label: 'Home', icon: '⌂' }];
  await breadcrumb.updateComplete;
  expect(label.firstElementChild?.getAttribute('part')).toBe('icon');
});

test('BREA-A01-F05 inserts the root once and hides it at first level on request', async () => {
  const breadcrumb = await mount([{ label: 'Guides' }]);
  breadcrumb.root = 'both';
  await breadcrumb.updateComplete;
  const root = breadcrumb.shadowRoot!;
  expect(root.querySelector('a')?.getAttribute('href')).toBe('/');
  expect(root.querySelector('[part="icon"]')).not.toBeNull();
  breadcrumb.items = [{ label: 'Home', href: '/' }, { label: 'Guides' }];
  await breadcrumb.updateComplete;
  expect(root.querySelectorAll('li')).toHaveLength(2);
  breadcrumb.items = [{ label: 'Guides' }];
  breadcrumb.hideRootAtFirstLevel = true;
  await breadcrumb.updateComplete;
  expect(root.querySelectorAll('li')).toHaveLength(1);
});

test('BREA-A01-F07 keeps a disabled step and its reason readable without a link', async () => {
  const breadcrumb = await mount([
    {
      label: 'Admin',
      href: '/admin',
      disabled: true,
      disabledReason: 'Access required',
    },
    { label: 'Users' },
  ]);
  const root = breadcrumb.shadowRoot!;
  expect(root.querySelector('a')).toBeNull();
  expect(
    root.querySelector('[aria-disabled="true"]')?.textContent?.trim(),
  ).toBe('Admin');
  expect(root.querySelector('[part="disabled-reason"]')?.textContent).toContain(
    'Access required',
  );
});

test('BREA-A01-F06 gives focusable steps a tooltip and configurable hover delay', async () => {
  const breadcrumb = await mount([
    { label: 'Install…', tooltip: 'Installation guide' },
  ]);
  breadcrumb.tooltipDelay = 250;
  await breadcrumb.updateComplete;
  const tip = breadcrumb.shadowRoot!.querySelector('war-tooltip')!;
  await tip.updateComplete;
  expect(tip.content).toBe('Installation guide');
  expect(tip.openDelay).toBe(250);
  const trigger = tip.querySelector<HTMLElement>('[part="label"]')!;
  trigger.focus();
  expect(tip.open).toBe(true);
  expect(trigger.getAttribute('aria-describedby')).toBeTruthy();
});

test('BREA-A01-F08 decodes path segments, maps labels and excludes queries', async () => {
  const breadcrumb = await mount([]);
  breadcrumb.fromUrl = 'https://example.com/docs/r%C3%A9sum%C3%A9?lang=en#top';
  breadcrumb.segmentLabels = { docs: 'Documentation' };
  breadcrumb.labelFormatter = (segment) => segment.toUpperCase();
  await breadcrumb.updateComplete;
  const root = breadcrumb.shadowRoot!;
  expect(root.querySelector('a')?.getAttribute('href')).toBe('/docs');
  expect(root.querySelector('a')?.textContent?.trim()).toBe('Documentation');
  expect(root.querySelector('[aria-current]')?.textContent?.trim()).toBe(
    'RÉSUMÉ',
  );
});

test('BREA-A01-F09 walks custom fields and reports a cycle', async () => {
  const breadcrumb = await mount([]);
  breadcrumb.idField = 'key';
  breadcrumb.parentField = 'up';
  breadcrumb.currentId = 'leaf';
  breadcrumb.tree = [
    { key: 'leaf', up: 'root', label: 'Leaf' },
    { key: 'root', label: 'Root' },
  ];
  await breadcrumb.updateComplete;
  const root = breadcrumb.shadowRoot!;
  expect(
    [...root.querySelectorAll('[part="label"]')].map((node) =>
      node.textContent?.trim(),
    ),
  ).toEqual(['Root', 'Leaf']);
  const error = new Promise<CustomEvent>((resolve) =>
    breadcrumb.addEventListener(
      'war-breadcrumb-path-error',
      (event) => resolve(event as CustomEvent),
      { once: true },
    ),
  );
  breadcrumb.tree = [{ key: 'leaf', up: 'leaf' }];
  await breadcrumb.updateComplete;
  expect(root.querySelectorAll('li')).toHaveLength(0);
  expect((await error).detail).toEqual({ reason: 'cycle' });
});

test('BREA-A01-F10 styles counts by variant and can hide zero', async () => {
  const breadcrumb = await mount([
    { label: 'Inbox', badge: 0, badgeColor: 'warning' },
  ]);
  const root = breadcrumb.shadowRoot!;
  expect(
    root.querySelector('[part="badge"][data-color="warning"]')?.textContent,
  ).toBe('0');
  breadcrumb.items = [{ label: 'Inbox', badge: 0, hideZeroBadge: true }];
  await breadcrumb.updateComplete;
  expect(root.querySelector('[part="badge"]')).toBeNull();
});

test('BREA-A01-F11 supplies template context and preserves the link when restored', async () => {
  const breadcrumb = await mount([
    { label: 'Home', href: '/' },
    { label: 'Guides' },
  ]);
  breadcrumb.itemTemplate = (item, index, { current }) =>
    `${index} ${item.label} ${current}`;
  await breadcrumb.updateComplete;
  const root = breadcrumb.shadowRoot!;
  const link = root.querySelector('a');
  expect(link?.textContent).toBe('0 Home false');
  expect(root.querySelector('[aria-current]')?.textContent).toBe(
    '1 Guides true',
  );
  breadcrumb.itemTemplate = undefined;
  await breadcrumb.updateComplete;
  expect(root.querySelector('a')).toBe(link);
  expect(link?.textContent?.trim()).toBe('Home');
});

test('BREA-A01-F12 displays placeholders, caches names and falls back to the ID', async () => {
  const breadcrumb = await mount([{ id: 'doc', label: 'Documentation' }]);
  let calls = 0;
  let resolveLabel!: (label: string) => void;
  const answer = new Promise<string>((resolve) => {
    resolveLabel = resolve;
  });
  breadcrumb.labelResolver = (id) => {
    calls++;
    return id === 'doc' ? answer : Promise.reject(new Error('Unavailable'));
  };
  await breadcrumb.updateComplete;
  const root = breadcrumb.shadowRoot!;
  expect(root.querySelector('[aria-current]')?.textContent?.trim()).toBe('…');
  resolveLabel('Resolved guide');
  await answer;
  for (let tick = 0; tick < 5; tick++) await Promise.resolve();
  await breadcrumb.updateComplete;
  expect(root.querySelector('[aria-current]')?.textContent?.trim()).toBe(
    'Resolved guide',
  );
  breadcrumb.items = [
    { id: 'doc', label: 'Documentation' },
    { id: 'missing', label: 'Unknown' },
  ];
  await breadcrumb.updateComplete;
  for (let tick = 0; tick < 5; tick++) await Promise.resolve();
  await breadcrumb.updateComplete;
  expect(root.querySelector('[aria-current]')?.textContent?.trim()).toBe(
    'missing',
  );
  expect(calls).toBe(2);
});

test('BREA-A02: separators, size, limits, label modes and sticky offset', async () => {
  const trail = document.createElement('war-breadcrumb');
  trail.items = [
    { label: 'Home', shortLabel: 'H', href: '#' },
    { label: 'A very long section title' },
  ];
  trail.separator = '>';
  trail.trailingSeparator = true;
  trail.itemMaxWidth = '4ch';
  trail.size = 'lg';
  trail.sticky = true;
  trail.stickyOffset = '12px';
  trail.labelMode = 'short';
  document.body.append(trail);
  await trail.updateComplete;
  const seps = trail.shadowRoot!.querySelectorAll('[part="separator"]');
  expect(seps).toHaveLength(2);
  expect(seps[0]!.textContent).toBe('>');
  expect(trail.getAttribute('size')).toBe('lg');
  expect(trail.shadowRoot!.querySelector('a')!.textContent).toContain('H');
  expect(trail.shadowRoot!.querySelector('a')!.hasAttribute('data-limit')).toBe(
    true,
  );
  expect(trail.style.getPropertyValue('--war-breadcrumb-sticky-offset')).toBe(
    '12px',
  );
  trail.setAttribute('wrap', 'false');
  expect(trail.wrap).toBe(false);
  trail.remove();
});

const long = Array.from({ length: 6 }, (_, i) => ({
  label: `Level ${i + 1}`,
  href: `#l${i + 1}`,
}));
async function make(props: Partial<WarBreadcrumb>): Promise<WarBreadcrumb> {
  const trail = document.createElement('war-breadcrumb');
  trail.items = long;
  Object.assign(trail, props);
  document.body.append(trail);
  await trail.updateComplete;
  return trail;
}
const labels = (t: WarBreadcrumb) =>
  Array.from(t.shadowRoot!.querySelectorAll('li[part="item"]')).map((li) =>
    li.hasAttribute('data-gap')
      ? '…'
      : li.textContent.replace(/[/\s]+/g, ' ').trim(),
  );

test('BREA-A03-F01/F02/F03: maxItems collapses, before/after, expand', async () => {
  const t = await make({ maxItems: 4, itemsAfterCollapse: 2 });
  expect(labels(t)).toEqual(['Level 1', '…', 'Level 5', 'Level 6']);
  t.itemsBeforeCollapse = 2;
  t.itemsAfterCollapse = 1;
  t.maxItems = 4;
  await t.updateComplete;
  expect(labels(t)).toEqual(['Level 1', 'Level 2', '…', 'Level 6']);
  const events: boolean[] = [];
  t.addEventListener('war-breadcrumb-expand-change', (e) =>
    events.push((e as CustomEvent<{ expanded: boolean }>).detail.expanded),
  );
  t.shadowRoot!.querySelector<HTMLButtonElement>('[part="ellipsis"]')!.click();
  await t.updateComplete;
  expect(labels(t)).toHaveLength(6);
  expect(events).toEqual([true]);
  t.remove();
});

test('BREA-A03-F04: menu mode lists hidden items as links', async () => {
  const t = await make({ maxItems: 3, overflowMode: 'menu' });
  t.shadowRoot!.querySelector<HTMLButtonElement>('[part="ellipsis"]')!.click();
  await t.updateComplete;
  expect(t.shadowRoot!.querySelectorAll('[part="menu"] a')).toHaveLength(4);
  t.remove();
});

test('BREA-A03-F05/F07/F11: width, budget and breakpoint limits', async () => {
  const t = await make({ responsive: true, containerWidth: 160 });
  expect(labels(t)).toContain('…');
  t.containerWidth = 2000;
  await t.updateComplete;
  expect(labels(t)).toHaveLength(6);
  t.responsive = false;
  t.characterBudget = 20;
  await t.updateComplete;
  expect(labels(t)).toContain('…');
  t.characterBudget = 0;
  t.maxItemsByBreakpoint = { '0': 3, '600': 5 };
  t.containerWidth = 400;
  await t.updateComplete;
  expect(labels(t)).toHaveLength(3);
  t.containerWidth = 700;
  await t.updateComplete;
  expect(labels(t)).toHaveLength(5);
  t.remove();
});

test('BREA-A03-F06: priority and pinned decide what collapses first', async () => {
  const items = long.map((item, i) => ({ ...item, priority: i === 2 ? 9 : 0 }));
  const t = await make({ items, maxItems: 4, itemsAfterCollapse: 1 });
  expect(labels(t).join()).toContain('Level 3');
  t.remove();
});

test('BREA-A03-F08/F12: mobile back link and scroll mode', async () => {
  const t = await make({
    mobileMode: 'back',
    breakpoint: 500,
    containerWidth: 300,
  });
  expect(labels(t)).toHaveLength(1);
  expect(t.shadowRoot!.querySelector('a')!.getAttribute('href')).toBe('#l5');
  t.mobileMode = 'none';
  t.overflowMode = 'scroll';
  t.maxItems = 3;
  await t.updateComplete;
  expect(labels(t)).toHaveLength(6);
  t.remove();
});

test('BREA-A03-F09/F10: animation and hidden preview', async () => {
  const t = await make({
    maxItems: 3,
    previewHidden: true,
    previewDelay: 50,
    animated: true,
    animationDuration: 120,
  });
  expect(t.hasAttribute('animate')).toBe(true);
  expect(t.shadowRoot!.querySelector('war-tooltip')).not.toBeNull();
  expect(t.shadowRoot!.querySelector('ol')!.getAttribute('style')).toContain(
    '120ms',
  );
  t.remove();
});

const nav = [
  { label: 'Home', href: '/' },
  { label: 'Docs', href: '/docs' },
  { label: 'API', href: '/docs/api' },
];
async function navTrail(props: Partial<WarBreadcrumb>): Promise<WarBreadcrumb> {
  const trail = document.createElement('war-breadcrumb');
  trail.items = nav;
  Object.assign(trail, props);
  document.body.append(trail);
  await trail.updateComplete;
  return trail;
}
const link = (t: WarBreadcrumb, i: number) =>
  t.shadowRoot!.querySelectorAll<HTMLAnchorElement>('a')[i]!;

test('BREA-A04-F01/F02: intercepted click calls the router; cancel stops it', async () => {
  const calls: (string | undefined)[] = [];
  const t = await navTrail({
    interceptLinks: true,
    router: (href) => calls.push(href),
  });
  const click = new MouseEvent('click', { bubbles: true, cancelable: true });
  link(t, 0).dispatchEvent(click);
  await Promise.resolve();
  expect(click.defaultPrevented).toBe(true);
  expect(calls).toEqual(['/']);
  t.addEventListener('war-breadcrumb-item-click', (e) => e.preventDefault());
  link(t, 1).dispatchEvent(
    new MouseEvent('click', { bubbles: true, cancelable: true }),
  );
  await Promise.resolve();
  expect(calls).toEqual(['/']);
  t.remove();
});

test('BREA-A04-F03/F10: modified clicks are left to the browser; target and rel apply', async () => {
  const t = await navTrail({ interceptLinks: true, openInNewTab: true });
  expect(link(t, 0).getAttribute('target')).toBe('_blank');
  expect(link(t, 0).getAttribute('rel')).toContain('noopener');
  t.openInNewTab = false;
  await t.updateComplete;
  const click = new MouseEvent('click', {
    bubbles: true,
    cancelable: true,
    ctrlKey: true,
  });
  link(t, 0).dispatchEvent(click);
  expect(click.defaultPrevented).toBe(false);
  t.remove();
});

test('BREA-A04-F04/F05/F11: auto current, go up and programmatic changes', async () => {
  const t = await navTrail({
    autoCurrent: true,
    address: '/docs/guide',
    matchMode: 'prefix',
  });
  expect(t.shadowRoot!.querySelector('[aria-current]')!.textContent).toContain(
    'Docs',
  );
  expect(t.canGoUp).toBe(true);
  t.autoCurrent = false;
  t.address = '';
  await t.updateComplete;
  t.currentIndex = 0;
  expect(t.canGoUp).toBe(false);
  expect(await t.goUp()).toBe(false);
  t.push({ label: 'Guide', href: '/docs/guide' });
  await t.updateComplete;
  expect(t.getTrail()).toHaveLength(4);
  t.replaceLast({ label: 'Intro', href: '/docs/intro' });
  await t.updateComplete;
  expect(t.getTrail().at(-1)!.label).toBe('Intro');
  expect(await t.navigateTo(1)).toBe(true);
  t.remove();
});

test('BREA-A04-F06/F07: guard waits and can block; history is synced', async () => {
  let release!: (value: boolean) => void;
  const t = await navTrail({
    beforeNavigate: () =>
      new Promise<boolean>((resolve) => (release = resolve)),
    syncHistory: true,
  });
  const pending = t.navigateTo(0);
  expect(t.guardPending).toBe(true);
  release(false);
  expect(await pending).toBe(false);
  expect(t.guardPending).toBe(false);
  t.beforeNavigate = () => true;
  expect(await t.navigateTo(1)).toBe(true);
  expect(t.historyState).toEqual({ breadcrumbIndex: 1 });
  window.dispatchEvent(
    new PopStateEvent('popstate', { state: { breadcrumbIndex: 0 } }),
  );
  expect(t.currentIndex).toBe(0);
  t.remove();
});

test('BREA-A04-F08/F09: prefetch once per item and external marks', async () => {
  const t = await navTrail({
    prefetch: true,
    prefetchDelay: 0,
    externalIcon: true,
  });
  t.items = [
    ...nav.slice(0, 2),
    { label: 'Out', href: 'https://example.org/x' },
    { label: 'End' },
  ];
  await t.updateComplete;
  const seen: string[] = [];
  t.addEventListener('war-breadcrumb-prefetch', (e) =>
    seen.push((e as CustomEvent<{ href: string }>).detail.href),
  );
  link(t, 0).dispatchEvent(new Event('pointerenter'));
  link(t, 0).dispatchEvent(new Event('pointerenter'));
  await new Promise((resolve) => setTimeout(resolve, 5));
  expect(seen).toEqual(['/']);
  expect(link(t, 2).getAttribute('rel')).toContain('noreferrer');
  expect(t.shadowRoot!.querySelector('[part="external"]')).not.toBeNull();
  t.remove();
});

const tree = [
  {
    label: 'Home',
    href: '/',
    siblings: [
      { label: 'Home', href: '/' },
      { label: 'Blog', href: '/blog' },
    ],
  },
  {
    label: 'Docs',
    href: '/docs',
    siblings: [
      { label: 'Docs', href: '/docs' },
      { label: 'Guides', href: '/guides' },
    ],
  },
  {
    label: 'API',
    children: [
      { label: 'Methods', href: '/m' },
      { label: 'Events', href: '/e' },
    ],
  },
];
async function menuTrail(
  props: Partial<WarBreadcrumb>,
): Promise<WarBreadcrumb> {
  const trail = document.createElement('war-breadcrumb');
  trail.items = tree;
  Object.assign(trail, props);
  document.body.append(trail);
  await trail.updateComplete;
  return trail;
}
const part = (t: WarBreadcrumb, name: string) =>
  t.shadowRoot!.querySelectorAll<HTMLElement>(`[part="${name}"]`);

test('BREA-A05-F01/F02/F03/F11: siblings, children, search and split', async () => {
  const t = await menuTrail({
    siblingsMenu: true,
    childrenMenu: true,
    menuSearch: true,
  });
  expect(part(t, 'menu-button')).toHaveLength(1);
  t.splitItems = true;
  await t.updateComplete;
  expect(part(t, 'menu-button')).toHaveLength(3);
  part(t, 'menu-button')[2]!.click();
  await t.updateComplete;
  expect(part(t, 'menu-item')).toHaveLength(2);
  const search = part(t, 'menu-search')[0] as HTMLInputElement;
  search.value = 'meth';
  search.dispatchEvent(new Event('input'));
  await t.updateComplete;
  expect(part(t, 'menu-item')).toHaveLength(1);
  expect(t.shadowRoot!.querySelector('mark')!.textContent).toBe('Meth');
  t.remove();
});

test('BREA-A05-F04: lazy items show loading, then entries or an error', async () => {
  let fail = false;
  const t = await menuTrail({
    siblingsMenu: true,
    splitItems: true,
    loadItems: () =>
      fail
        ? Promise.reject(new Error('x'))
        : Promise.resolve([{ label: 'Loaded', href: '/l' }]),
  });
  part(t, 'menu-button')[0]!.click();
  await t.updateComplete;
  expect(part(t, 'menu-status')[0]!.textContent).toContain('Loading');
  await new Promise((resolve) => setTimeout(resolve, 0));
  await t.updateComplete;
  expect(part(t, 'menu-item')[0]!.textContent).toContain('Loaded');
  fail = true;
  part(t, 'menu-button')[0]!.click();
  part(t, 'menu-button')[0]!.click();
  await new Promise((resolve) => setTimeout(resolve, 0));
  await t.updateComplete;
  expect(part(t, 'menu-status')[0]!.getAttribute('role')).toBe('alert');
  t.remove();
});

test('BREA-A05-F05/F06: editing, typeahead and path change', async () => {
  const t = await menuTrail({
    editable: true,
    suggestions: ['Home/Docs/API/Methods'],
  });
  part(t, 'edit')[0]!.click();
  await t.updateComplete;
  const input = part(t, 'path-input')[0] as HTMLInputElement;
  expect(input.value).toBe('Home/Docs/API');
  input.value = 'Home/D';
  input.dispatchEvent(new Event('input'));
  await new Promise((resolve) => setTimeout(resolve, 0));
  await t.updateComplete;
  input.value = 'Home/Docs/API/Me';
  input.dispatchEvent(new Event('input'));
  await new Promise((resolve) => setTimeout(resolve, 0));
  await t.updateComplete;
  input.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Tab', cancelable: true }),
  );
  await t.updateComplete;
  expect((part(t, 'path-input')[0] as HTMLInputElement).value).toBe(
    'Home/Docs/API/Methods',
  );
  const paths: string[] = [];
  t.addEventListener('war-breadcrumb-path-change', (e) =>
    paths.push((e as CustomEvent<{ path: string }>).detail.path),
  );
  part(t, 'path-input')[0]!.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Enter' }),
  );
  expect(paths).toEqual(['Home/Docs/API/Methods']);
  t.remove();
});

test('BREA-A05-F07/F10: copy path and favourites', async () => {
  const written: string[] = [];
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: {
      writeText: (text: string) => (written.push(text), Promise.resolve()),
    },
  });
  const t = await menuTrail({
    copyButton: true,
    favoriteButton: true,
    copyFormat: 'markdown',
  });
  expect(await t.copyPath()).toBe(true);
  expect(written[0]).toContain('[Home](/)');
  await t.updateComplete;
  expect(part(t, 'copy')).toHaveLength(1);
  t.addFavorite();
  await t.updateComplete;
  expect(t.favorites).toHaveLength(1);
  expect(part(t, 'favorites-button')).toHaveLength(1);
  t.remove();
});

test('BREA-A05-F08/F09/F12: drop, context menu and shortcuts', async () => {
  const t = await menuTrail({
    dropTarget: true,
    acceptTypes: ['text/plain'],
    contextMenu: true,
    menuItems: [{ id: 'open', label: 'Open' }],
    shortcuts: true,
    shortcutHelp: true,
  });
  const drops: number[] = [];
  t.addEventListener('war-breadcrumb-drop', (e) =>
    drops.push((e as CustomEvent<{ index: number }>).detail.index),
  );
  const li = t.shadowRoot!.querySelectorAll('li')[1]!;
  const transfer = { types: ['text/plain'], getData: () => 'x' };
  const over = new Event('dragover', { cancelable: true, bubbles: true });
  Object.assign(over, { dataTransfer: transfer });
  li.dispatchEvent(over);
  await t.updateComplete;
  expect(li.hasAttribute('data-drop-over')).toBe(true);
  const drop = new Event('drop', { cancelable: true, bubbles: true });
  Object.assign(drop, { dataTransfer: transfer });
  li.dispatchEvent(drop);
  expect(drops).toEqual([1]);
  li.dispatchEvent(
    new MouseEvent('contextmenu', { cancelable: true, bubbles: true }),
  );
  await t.updateComplete;
  const actions: string[] = [];
  t.addEventListener('war-breadcrumb-menu-action', (e) =>
    actions.push((e as CustomEvent<{ action: string }>).detail.action),
  );
  part(t, 'menu-item')[0]!.click();
  expect(actions).toEqual(['open']);
  t.dispatchEvent(new KeyboardEvent('keydown', { key: '?' }));
  await t.updateComplete;
  expect(part(t, 'shortcut-help')).toHaveLength(1);
  t.remove();
});

const pages = [
  { label: 'Home', href: '/' },
  { label: 'Shop', href: '/shop', permission: 'shop' },
  { label: 'Shoes', href: '/shop/shoes' },
];
async function dataTrail(
  props: Partial<WarBreadcrumb>,
): Promise<WarBreadcrumb> {
  const trail = document.createElement('war-breadcrumb');
  trail.items = pages;
  Object.assign(trail, props);
  document.body.append(trail);
  await trail.updateComplete;
  return trail;
}
const texts = (t: WarBreadcrumb) =>
  Array.from(t.shadowRoot!.querySelectorAll('li[part="item"]')).map((li) =>
    li.textContent.replace(/[/\s]+/g, ' ').trim(),
  );

test('BREA-A06-F01/F02: structured data, JSON-LD script and title', async () => {
  const t = await dataTrail({
    jsonLd: true,
    syncTitle: true,
    titleTemplate: '{trail} - Store',
    titleSeparator: ' < ',
  });
  const data = t.getStructuredData() as {
    itemListElement: { name: string; position: number }[];
  };
  expect(data.itemListElement.map((entry) => entry.name)).toEqual([
    'Home',
    'Shop',
    'Shoes',
  ]);
  expect(
    (
      JSON.parse(
        t.querySelector('script[type="application/ld+json"]')!.textContent,
      ) as Record<string, unknown>
    )['@type'],
  ).toBe('BreadcrumbList');
  expect(document.title).toBe('Shoes < Shop < Home - Store');
  t.jsonLd = false;
  await t.updateComplete;
  expect(t.querySelector('script')).toBeNull();
  t.remove();
});

test('BREA-A06-F03/F04: trail types and several paths', async () => {
  const t = await dataTrail({ trailType: 'history' });
  t.visit({ label: 'A', href: '/a' });
  t.visit({ label: 'B', href: '/b' });
  t.visit({ label: 'A', href: '/a' });
  await t.updateComplete;
  expect(texts(t)).toEqual(['B', 'A']);
  t.trailType = 'attribute';
  t.items = [{ label: 'Large', key: 'Size' } as never];
  await t.updateComplete;
  expect(texts(t)).toEqual(['Size: Large']);
  t.trailType = 'location';
  t.paths = {
    news: [{ label: 'News' }, { label: 'Story' }],
    shop: [{ label: 'Shop' }, { label: 'Story' }],
  };
  t.canonical = 'shop';
  t.entryPath = 'news';
  await t.updateComplete;
  expect(texts(t)[0]).toBe('News');
  t.pathStrategy = 'canonical';
  await t.updateComplete;
  expect(texts(t)[0]).toBe('Shop');
  t.remove();
});

test('BREA-A06-F05/F09/F10: filesystem, steps and adapters', async () => {
  const t = await dataTrail({
    mode: 'filesystem',
    rootStyle: 'windows',
    adapter: 'filesystem',
    data: 'Users/ada/docs',
  });
  expect(texts(t)[0]).toBe('C:');
  expect(t.shadowRoot!.querySelector('[part=separator]')!.textContent).toBe(
    '\\',
  );
  t.mode = 'steps';
  t.adapter = 'list';
  t.data = ['Cart', 'Address', 'Payment'];
  t.currentIndex = 1;
  await t.updateComplete;
  const lis = t.shadowRoot!.querySelectorAll('li[part="item"]');
  expect(lis[1]!.querySelector('[aria-current]')).not.toBeNull();
  expect(lis[2]!.querySelector('[aria-disabled=true]')).not.toBeNull();
  t.mode = 'trail';
  t.adapter = 'json-ld';
  t.data = {
    itemListElement: [
      { position: 2, name: 'B' },
      { position: 1, name: 'A' },
    ],
  };
  await t.updateComplete;
  expect(texts(t)).toEqual(['A', 'B']);
  t.remove();
});

test('BREA-A06-F06/F07/F11/F12: group sync, hooks, permissions and persistence', async () => {
  const a = await dataTrail({
    linkGroup: 'g',
    syncSelection: true,
    interaction: true,
    interceptLinks: true,
  });
  const b = await dataTrail({
    linkGroup: 'g',
    tree: [
      { id: 'x', label: 'X' },
      { id: 'y', label: 'Y', parentId: 'x' },
    ],
    currentId: 'x',
  });
  const seen: string[] = [];
  a.hooks = { 'breadcrumb-navigate': () => seen.push('hook') };
  a.addEventListener('war-breadcrumb-interaction', (e) =>
    seen.push((e as CustomEvent<{ type: string }>).detail.type),
  );
  await a.navigateTo(0);
  expect(seen).toContain('hook');
  expect(seen).toContain('breadcrumb-navigate');
  a.canAccess = (permission) => permission !== 'shop';
  await a.updateComplete;
  expect(texts(a)).toEqual(['Home', 'Shoes']);
  a.deniedPolicy = 'text';
  await a.updateComplete;
  expect(texts(a)).toHaveLength(3);
  a.persistKey = 'k';
  a.storage = 'memory';
  a.deniedPolicy = 'hide';
  await a.updateComplete;
  const c = document.createElement('war-breadcrumb');
  c.persistKey = 'k';
  c.storage = 'memory';
  document.body.append(c);
  await c.updateComplete;
  expect(texts(c)).toEqual(['Home', 'Shoes']);
  a.remove();
  b.remove();
  c.remove();
});

const a11yItems = [
  { label: 'Home', href: '/' },
  { label: 'Shop', href: '/shop' },
  { label: 'Shoes', href: '/shop/shoes' },
  { label: 'Trail', href: '/shop/shoes/trail' },
  { label: 'Model' },
];
async function a11yTrail(
  props: Partial<WarBreadcrumb>,
): Promise<WarBreadcrumb> {
  const trail = document.createElement('war-breadcrumb');
  trail.items = a11yItems;
  Object.assign(trail, props);
  document.body.append(trail);
  await trail.updateComplete;
  return trail;
}

test('BREA-A07-F01/F02/F03/F08: landmark name, list, current and separators', async () => {
  const t = await a11yTrail({
    label: 'You are here',
    reportSetSize: true,
    currentValue: 'location',
  });
  const nav = t.shadowRoot!.querySelector('nav')!;
  expect(nav.getAttribute('aria-label')).toBe('You are here');
  t.labelledBy = 'heading';
  await t.updateComplete;
  expect(nav.getAttribute('aria-labelledby')).toBe('heading');
  expect(nav.hasAttribute('aria-label')).toBe(false);
  expect(t.shadowRoot!.querySelector('li')!.getAttribute('aria-setsize')).toBe(
    '5',
  );
  expect(
    t.shadowRoot!.querySelector('[aria-current]')!.getAttribute('aria-current'),
  ).toBe('location');
  expect(
    t
      .shadowRoot!.querySelector('[part=separator]')!
      .getAttribute('aria-hidden'),
  ).toBe('true');
  t.listSemantics = 'none';
  await t.updateComplete;
  expect(t.shadowRoot!.querySelector('ol')!.hasAttribute('role')).toBe(false);
  t.remove();
});

test('BREA-A07-F04/F05/F06: roving keys, ellipsis name and focus on expand', async () => {
  const t = await a11yTrail({ keyboard: 'roving', maxItems: 3 });
  const links = () =>
    Array.from(t.shadowRoot!.querySelectorAll<HTMLElement>('a[part=link]'));
  const ellipsis = t.shadowRoot!.querySelector<HTMLElement>('[part=ellipsis]')!;
  expect(ellipsis.getAttribute('aria-label')).toBe('Show 3 hidden steps');
  expect(ellipsis.getAttribute('aria-expanded')).toBe('false');
  links()[0]!.focus();
  links()[0]!.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'End',
      bubbles: true,
      cancelable: true,
    }),
  );
  expect(t.shadowRoot!.activeElement).not.toBeNull();
  ellipsis.click();
  await t.updateComplete;
  await t.updateComplete;
  expect(t.shadowRoot!.activeElement?.textContent).toContain('Shop');
  t.collapseTrail();
  await t.updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(t.shadowRoot!.activeElement?.getAttribute('part')).toBe('ellipsis');
  t.remove();
});

test('BREA-A07-F07: announcements skip the first load', async () => {
  const t = await a11yTrail({ announce: true, announceLevel: 'detailed' });
  const live = () =>
    t.shadowRoot!.querySelector('[part=announcer]')!.textContent.trim();
  expect(live()).toBe('');
  t.items = [...a11yItems.slice(0, 2), { label: 'Cart' }];
  await t.updateComplete;
  await t.updateComplete;
  expect(live()).toContain('Cart');
  expect(live()).toContain('3 of 3');
  t.remove();
});

test('BREA-A07-F09: type-ahead moves through menu entries and Escape returns focus', async () => {
  const t = await a11yTrail({
    siblingsMenu: true,
    splitItems: true,
    typeAhead: true,
    items: [
      {
        label: 'Home',
        href: '/',
        siblings: [
          { label: 'Apples', href: '/a' },
          { label: 'Bananas', href: '/b' },
        ],
      },
      { label: 'End' },
    ],
  });
  const button =
    t.shadowRoot!.querySelector<HTMLButtonElement>('[part=menu-button]')!;
  button.click();
  await t.updateComplete;
  const entries =
    t.shadowRoot!.querySelectorAll<HTMLElement>('[role=menuitem]');
  entries[0]!.focus();
  entries[0]!.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'b', bubbles: true, composed: true }),
  );
  expect(t.shadowRoot!.activeElement?.textContent).toContain('Bananas');
  t.shadowRoot!.activeElement!.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      composed: true,
    }),
  );
  await t.updateComplete;
  expect(t.shadowRoot!.activeElement).toBe(button);
  t.remove();
});

test('BREA-A07-F10/F11/F12: ring, contrast and motion options reflect', async () => {
  const t = await a11yTrail({
    focusRing: 'strong',
    contrastMode: 'more',
    forcedColors: true,
    motion: 'reduced',
    respectReducedMotion: false,
  });
  expect(t.getAttribute('focus-ring')).toBe('strong');
  expect(t.getAttribute('contrast-mode')).toBe('more');
  expect(t.hasAttribute('forced-colors')).toBe(true);
  expect(t.getAttribute('motion')).toBe('reduced');
  expect(t.getAttribute('respect-reduced-motion')).toBe('false');
  t.remove();
});
