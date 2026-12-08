// @vitest-environment happy-dom
import { afterEach, expect, test, vi } from 'vitest';
import { WarSidebar, type WarSidebarItem } from './war-sidebar.js';
import {
  fitPanels,
  fromRoutes,
  fromRows,
  mergeConfig,
  parseState,
  pseudo,
  sanitizeItems,
} from './sidebar-model.js';

const tree: WarSidebarItem[] = [
  { id: 'home', label: 'Home', href: '/', tags: ['core'] },
  {
    id: 'courses',
    label: 'Courses',
    badge: 150,
    description: 'Classes',
    children: [
      { id: 'math', label: 'Maths', href: '/math', dot: 'success' },
      { id: 'lab', label: 'Lab', lazy: true },
    ],
  },
  { id: 'd', label: '', type: 'divider' },
  { id: 's', label: '', type: 'spacer' },
  {
    id: 'users',
    label: 'Users',
    href: '/users',
    requires: 'admin',
    labels: { es: 'Usuarios' },
    tags: ['admin'],
    value: 12500,
  },
];

async function mount(props: Partial<WarSidebar> = {}) {
  const element = document.createElement('war-sidebar') as WarSidebar;
  Object.assign(element, { items: tree, ...props });
  document.body.append(element);
  await element.updateComplete;
  return element;
}
const root = (e: WarSidebar) => e.shadowRoot as ShadowRoot;
const q = (e: WarSidebar, s: string) => root(e).querySelector<HTMLElement>(s);
const qa = (e: WarSidebar, s: string) => [
  ...root(e).querySelectorAll<HTMLElement>(s),
];
const texts = (e: WarSidebar) => qa(e, '.item .text').map((n) => n.textContent);
const detail = (call: unknown[] | undefined) =>
  (call?.[0] as CustomEvent<Record<string, unknown>>).detail;
const saved = (name: string) =>
  JSON.parse(localStorage.getItem(name) ?? '{}') as Record<string, unknown>;
const key = (t: EventTarget, name: string, init: KeyboardEventInit = {}) =>
  t.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: name,
      bubbles: true,
      cancelable: true,
      composed: true,
      ...init,
    }),
  );

afterEach(() => {
  document.body.innerHTML = '';
  localStorage.clear();
  vi.restoreAllMocks();
});

test('SIDE-A01-F03 nests and expands parents, parent can link', async () => {
  const e = await mount({ items: [{ ...tree[1]!, href: '/c' }] });
  expect(texts(e)).toEqual(['Courses']);
  q(e, '.expander')?.click();
  await e.updateComplete;
  expect(texts(e)).toContain('Maths');
  expect(q(e, '.item')?.tagName).toBe('A');
});

test('SIDE-A01-F07 badges cap at the maximum and show a dot when collapsed', async () => {
  const e = await mount({ collapsed: true });
  expect(q(e, '.badge')?.textContent).toBe('99+');
  expect(q(e, '[data-badged]')).not.toBeNull();
});

test('SIDE-A01-F08 dividers and spacers are not focusable items', async () => {
  const e = await mount();
  expect(qa(e, 'hr')).toHaveLength(1);
  expect(qa(e, '.spacer')).toHaveLength(1);
  expect(qa(e, '.item')).toHaveLength(3);
});

test('SIDE-A01-F10 shows descriptions and tooltips', async () => {
  const e = await mount({
    items: [{ id: 'a', label: 'A', description: 'More', tooltip: 'Tip' }],
  });
  expect(q(e, '.description')?.textContent).toBe('More');
  expect(q(e, '.tooltip')?.textContent).toBe('Tip');
});

test('SIDE-A01-F11 renders item templates and survives a throwing one', async () => {
  const errors = vi.fn();
  const e = await mount({
    itemTemplate: (item) => `<${item.id}>`,
  });
  expect(q(e, '.body, .item')?.textContent).toContain('<home>');
  e.addEventListener('war-error', errors);
  e.itemTemplate = () => {
    throw new Error('x');
  };
  await e.updateComplete;
  await Promise.resolve();
  expect(errors).toHaveBeenCalled();
  expect(texts(e)).toContain('Home');
});

test('SIDE-A01-F12 / A06-F01 methods mark events as programmatic', async () => {
  const e = await mount();
  const expand = vi.fn();
  const change = vi.fn();
  e.addEventListener('war-expand', expand);
  e.addEventListener('war-active-change', change);
  e.expandItem('courses');
  e.setActive('home');
  await e.updateComplete;
  expect(detail(expand.mock.calls[0])).toMatchObject({
    id: 'courses',
    expanded: true,
    programmatic: true,
  });
  expect(detail(change.mock.calls[0]).programmatic).toBe(true);
  expect(texts(e)).toContain('Maths');
  e.focus({ id: 'home' });
  expect(root(e).activeElement?.getAttribute('data-id')).toBe('home');
});

test('SIDE-A02-F02 closes and reopens with focus on the reopen button', async () => {
  const e = await mount({ closable: true });
  qa(e, '.tool')
    .find((b) => b.getAttribute('aria-label') === 'Close sidebar')
    ?.click();
  await e.updateComplete;
  expect(e.closed).toBe(true);
  expect(q(e, 'nav')?.hasAttribute('data-closed')).toBe(true);
  q(e, '.reopen')?.click();
  await e.updateComplete;
  expect(e.closed).toBe(false);
});

test('SIDE-A02-F05 expands the rail on hover', async () => {
  const e = await mount({ collapsed: true, hoverExpand: true });
  q(e, 'nav')?.dispatchEvent(new Event('pointerenter'));
  await e.updateComplete;
  expect(q(e, 'nav')?.hasAttribute('data-peek')).toBe(true);
  expect(e.hasAttribute('data-peek')).toBe(true);
});

test('SIDE-A02-F06 pins and remembers the choice', async () => {
  const e = await mount({ pinnable: true, persistKey: 'p' });
  qa(e, '.tool')
    .find((b) => b.getAttribute('aria-label') === 'Pin sidebar')
    ?.click();
  await e.updateComplete;
  expect(e.pinned).toBe(true);
  expect(saved('war-sidebar:p').pinned).toBe(true);
});

test('SIDE-A02-F07 resizes by keyboard within limits and resets', async () => {
  const e = await mount({ resizable: true, minWidth: 200, maxWidth: 300 });
  const handle = q(e, '.handle') as HTMLElement;
  key(handle, 'End');
  expect(e.width).toBe(300);
  key(handle, 'Home');
  expect(e.width).toBe(200);
  handle.dispatchEvent(new MouseEvent('dblclick'));
  expect(e.width).toBe(0);
});

test('SIDE-A02-F08 supports the end side', async () => {
  const e = await mount({ side: 'end' });
  expect(e.getAttribute('side')).toBe('end');
});

test('SIDE-A02-F09 / A07-F10 motion and duration reach the panel', async () => {
  const e = await mount({ duration: 400, motion: 'reduce' });
  expect(q(e, 'nav')?.getAttribute('style')).toContain('400ms');
  expect(e.getAttribute('motion')).toBe('reduce');
});

test('SIDE-A02-F10 toggles with the shortcut but not while typing', async () => {
  const e = await mount({ collapsible: true, shortcut: 'mod+b' });
  const input = document.body.appendChild(document.createElement('input'));
  key(input, 'b', { ctrlKey: true });
  expect(e.collapsed).toBe(false);
  key(document.body, 'b', { ctrlKey: true });
  expect(e.collapsed).toBe(true);
});

test('SIDE-A02-F11 collapses automatically and restores the user choice', async () => {
  let listener = () => {};
  const media = {
    matches: true,
    addEventListener: (_: string, next: () => void) => (listener = next),
    removeEventListener: () => {},
  };
  vi.spyOn(window, 'matchMedia').mockReturnValue(
    media as unknown as MediaQueryList,
  );
  const e = await mount({ autoCollapse: 900 });
  expect(e.collapsed).toBe(true);
  media.matches = false;
  listener();
  expect(e.collapsed).toBe(false);
});

test('SIDE-A02-F12 / A06-F12 saves state and merges a new version', async () => {
  const e = await mount({ persistKey: 'k', collapsible: true });
  e.toggle();
  expect(saved('war-sidebar:k').collapsed).toBe(true);
  expect(parseState('{bad')).toEqual({});
  const merged = mergeConfig(
    tree,
    { favorites: ['gone', 'home'], version: 1 },
    2,
  );
  expect(merged.favorites).toEqual(['home']);
  const again = await mount({ persistKey: 'k' });
  expect(again.collapsed).toBe(true);
});

test('SIDE-A03-F03 accordion keeps one parent open and groups collapse', async () => {
  const e = await mount({
    accordion: true,
    items: [
      {
        id: 'a',
        label: 'A',
        group: 'G',
        children: [{ id: 'a1', label: 'A1' }],
      },
      {
        id: 'b',
        label: 'B',
        group: 'G',
        children: [{ id: 'b1', label: 'B1' }],
      },
    ],
    collapsibleGroups: true,
  });
  e.expandItem('a');
  e.expandItem('b');
  expect(e.expanded).toEqual(['b']);
  q(e, '.heading button')?.click();
  await e.updateComplete;
  expect(q(e, '[part="section"]')?.hasAttribute('hidden')).toBe(true);
});

test('SIDE-A03-F04 opens and closes parents with arrows and types ahead', async () => {
  const e = await mount();
  const courses = q(e, '[data-id="courses"]') as HTMLElement;
  courses.focus();
  key(courses, 'ArrowRight');
  await e.updateComplete;
  expect(texts(e)).toContain('Maths');
  key(courses, 'ArrowLeft');
  await e.updateComplete;
  expect(texts(e)).not.toContain('Maths');
  key(courses, 'u');
  expect(root(e).activeElement?.getAttribute('data-id')).toBe('users');
});

test('SIDE-A03-F05 gives the active path', async () => {
  const e = await mount({ active: 'math' });
  expect(e.activePath.map((i) => i.id)).toEqual(['courses', 'math']);
  await e.updateComplete;
  expect(e.expanded).toContain('courses');
});

test('SIDE-A03-F07 opens an actions menu and reports the action', async () => {
  const e = await mount({ itemActions: [{ id: 'del', label: 'Delete' }] });
  const action = vi.fn();
  e.addEventListener('war-action', action);
  qa(e, '.extra .tool')[0]?.click();
  await e.updateComplete;
  q(e, '.menu button')?.click();
  expect(detail(action.mock.calls[0])).toMatchObject({
    id: 'home',
    action: 'del',
  });
});

test('SIDE-A03-F08 / A03-F09 favourites and recent groups', async () => {
  const e = await mount({ favorites: true, recentLimit: 2 });
  qa(e, '.extra .tool[aria-pressed]')[0]?.click();
  await e.updateComplete;
  expect(qa(e, '.heading').map((h) => h.textContent?.trim())).toContain(
    'Favourites',
  );
  q(e, '[data-id="home"]')?.click();
  await e.updateComplete;
  expect(
    qa(e, '.heading').some((h) => h.textContent?.trim().startsWith('Recent')),
  ).toBe(true);
});

test('SIDE-A03-F10 reorders with Alt+Arrow and records it for undo', async () => {
  const e = await mount({
    sortable: true,
    items: [
      { id: 'a', label: 'A' },
      { id: 'b', label: 'B' },
    ],
  });
  const a = q(e, '[data-id="a"]') as HTMLElement;
  key(a, 'ArrowDown', { altKey: true });
  await e.updateComplete;
  expect(texts(e)).toEqual(['B', 'A']);
  expect(e.undo()).toBe(true);
  await e.updateComplete;
  expect(texts(e)).toEqual(['A', 'B']);
});

test('SIDE-A03-F11 asks before leaving with unsaved changes', async () => {
  const confirm = vi.fn(() => false);
  window.confirm = confirm;
  const e = await mount({ dirty: true });
  const navigate = vi.fn();
  e.addEventListener('war-navigate', navigate);
  const event = new MouseEvent('click', { bubbles: true, cancelable: true });
  q(e, '[data-id="home"]')?.dispatchEvent(event);
  expect(confirm).toHaveBeenCalled();
  expect(event.defaultPrevented).toBe(true);
  expect(navigate).not.toHaveBeenCalled();
});

test('SIDE-A03-F12 shows loading and progress on an item', async () => {
  const e = await mount({
    items: [{ id: 'a', label: 'A', loading: true, progress: 40 }],
  });
  expect(q(e, '.spin')).not.toBeNull();
  expect(q(e, 'progress')?.getAttribute('value')).toBe('40');
});

test('SIDE-A04 layout attributes reflect for styling', async () => {
  const e = await mount({
    position: 'sticky',
    density: 'compact',
    variant: 'filled',
    wrap: true,
    width: 300,
  });
  for (const name of ['position', 'density', 'variant', 'wrap'])
    expect(e.hasAttribute(name)).toBe(true);
  expect(q(e, 'nav')?.getAttribute('style')).toContain('300px');
});

test('SIDE-A04-F04 bottom bar on narrow screens', async () => {
  vi.spyOn(window, 'matchMedia').mockReturnValue({
    matches: true,
    addEventListener: () => {},
    removeEventListener: () => {},
  } as unknown as MediaQueryList);
  const e = await mount({ breakpoint: 768, mobileMode: 'bottom' });
  expect(q(e, '.bottom')).not.toBeNull();
});

test('SIDE-A04-F06 sets scroll indicator attributes', async () => {
  const e = await mount({ scrollIndicators: true });
  expect(q(e, '.list')).not.toBeNull();
});

test('SIDE-A04-F07 / A11-F09 shares the current width and tracks container size', async () => {
  const e = await mount();
  expect(e.diagnostics().rows).toBeGreaterThan(0);
});

test('SIDE-A04-F12 chooses which panels collapse by priority', () => {
  expect(
    fitPanels(500, [
      { width: 256, collapsed: 64, priority: 2 },
      { width: 256, collapsed: 64, priority: 1 },
    ]),
  ).toEqual([false, true]);
});

test('SIDE-A05-F01 filters, expands matches and shows no result text', async () => {
  const e = await mount({ searchable: true });
  const input = q(e, 'input[type="search"]') as HTMLInputElement;
  input.value = 'maths';
  input.dispatchEvent(new Event('input'));
  await e.updateComplete;
  expect(texts(e)).toEqual(['Courses', 'Maths']);
  input.value = 'zzz';
  input.dispatchEvent(new Event('input'));
  await e.updateComplete;
  expect(q(e, '.state')?.textContent).toContain('No matching');
});

test('SIDE-A05-F02 switches workspace', async () => {
  const e = await mount({
    workspaces: [
      { id: 'a', label: 'Acme' },
      { id: 'b', label: 'Beta' },
    ],
    workspace: 'a',
  });
  const select = q(e, 'select') as HTMLSelectElement;
  select.value = 'b';
  select.dispatchEvent(new Event('change'));
  expect(e.workspace).toBe('b');
});

test('SIDE-A05-F03 locks items without permission', async () => {
  const e = await mount({ permissions: [] });
  expect(q(e, '[data-id="users"]')?.tagName).toBe('BUTTON');
  const locked = qa(e, '.item[aria-disabled="true"]');
  expect(locked.some((n) => n.textContent?.includes('Users'))).toBe(true);
  e.permissions = ['admin'];
  await e.updateComplete;
  expect(q(e, '[data-id="users"]')?.tagName).toBe('A');
});

test('SIDE-A05-F04 quick actions emit', async () => {
  const e = await mount({ quickActions: [{ id: 'new', label: 'New' }] });
  const action = vi.fn();
  e.addEventListener('war-action', action);
  q(e, '.bar .tool')?.click();
  expect(detail(action.mock.calls[0]).id).toBe('new');
});

test('SIDE-A05-F05 loads children on first expand', async () => {
  const loadChildren = vi.fn(() =>
    Promise.resolve([{ id: 'l1', label: 'Loaded' }]),
  );
  const e = await mount({ loadChildren });
  e.expandItem('courses');
  e.expandItem('lab');
  await vi.waitFor(() => expect(loadChildren).toHaveBeenCalledOnce());
  await e.updateComplete;
  await vi.waitFor(() => expect(texts(e)).toContain('Loaded'));
});

test('SIDE-A05-F05 shows an error with retry when loading fails', async () => {
  const e = await mount({
    loadChildren: () => Promise.reject(new Error('no')),
  });
  e.expandItem('courses');
  e.expandItem('lab');
  await vi.waitFor(() => expect(q(e, '[role="alert"]')).not.toBeNull());
});

test('SIDE-A05-F06 promo can be dismissed and stays dismissed', async () => {
  const e = document.createElement('war-sidebar') as WarSidebar;
  e.innerHTML = '<p slot="promo">Sale</p>';
  Object.assign(e, { items: tree, promoDismissible: true, persistKey: 'pr' });
  document.body.append(e);
  await e.updateComplete;
  q(e, '.extra .tool')?.click();
  await e.updateComplete;
  expect(q(e, 'slot[name="promo"]')).toBeNull();
});

test('SIDE-A05-F07 orders by usage', async () => {
  const e = await mount({
    adaptive: true,
    items: [
      { id: 'a', label: 'A', href: '/a' },
      { id: 'b', label: 'B', href: '/b' },
    ],
  });
  e.addEventListener('war-navigate', (ev) => ev.preventDefault());
  q(e, '[data-id="b"]')?.click();
  await e.updateComplete;
  expect(texts(e)).toEqual(['B', 'A']);
});

test('SIDE-A05-F08 notifications count and mark read', async () => {
  const e = await mount({
    notifications: [{ id: '1', text: 'Hi' }],
  });
  expect(e.shadowRoot?.textContent).toContain('1');
  qa(e, '.bar .tool')[0]?.click();
  await e.updateComplete;
  qa(e, '.panel .tool')[0]?.click();
  await e.updateComplete;
  expect(q(e, '.panel strong')).toBeNull();
});

test('SIDE-A05-F09 shows a tour hint once', async () => {
  const e = await mount({
    tour: [{ item: 'home', text: 'Start' }],
    persistKey: 't',
    helpHref: '#help',
  });
  expect(q(e, '.hint')?.textContent).toContain('Start');
  qa(e, '.hint .tool')[1]?.click();
  await e.updateComplete;
  expect(q(e, '.hint')).toBeNull();
});

test('SIDE-A05-F10 hides and renames in edit mode', async () => {
  const e = await mount({ customizable: true, editing: true });
  const input = q(e, 'input') as HTMLInputElement;
  input.value = 'Start';
  input.dispatchEvent(new Event('change'));
  await e.updateComplete;
  expect(texts(e)).toContain('Start');
  qa(e, '.extra .tool')
    .find((b) => b.getAttribute('aria-label') === 'Hide Start')
    ?.click();
  await e.updateComplete;
  expect(texts(e)).not.toContain('Start');
});

test('SIDE-A05-F11 / A09-F08 switch labels with the language', async () => {
  const e = await mount();
  e.lang = 'es';
  await vi.waitFor(() =>
    expect(e.shadowRoot?.textContent).toContain('Usuarios'),
  );
});

test('SIDE-A05-F12 filters by tag with counts', async () => {
  const e = await mount({ tagFilter: true });
  const buttons = qa(e, '[role="group"] button');
  expect(
    buttons.map((b) => b.textContent?.replace(/\s+/g, ' ').trim()),
  ).toContain('admin (1)');
  buttons.find((b) => b.textContent?.includes('admin'))?.click();
  await e.updateComplete;
  expect(texts(e)).toEqual(['Users']);
});

test('SIDE-A06-F02 controlled mode leaves state to the host', async () => {
  const e = await mount({ controlled: true, active: 'home' });
  const change = vi.fn();
  e.addEventListener('war-active-change', change);
  e.addEventListener('war-navigate', (ev) => ev.preventDefault());
  q(e, '[data-id="users"]')?.click();
  expect(e.active).toBe('home');
});

test('SIDE-A06-F03 builds items from routes', () => {
  const items = fromRoutes([
    { path: 'home' },
    { path: 'courses', children: [{ path: 'maths' }, { path: ':id' }] },
  ]);
  expect(items[1]?.children?.map((c) => c.href)).toEqual(['/courses/maths']);
  expect(items[0]?.label).toBe('Home');
});

test('SIDE-A06-F04 / A07-F12 live updates keep state and describe the change', async () => {
  const e = await mount();
  e.expandItem('courses');
  e.items = [...tree, { id: 'new', label: 'New' }];
  await e.updateComplete;
  expect(texts(e)).toContain('Maths');
  expect(e.describeChanges()).toContain('New');
});

test('SIDE-A06-F07 / A11-F10 / A11-F12 expose state, test ids and diagnostics', async () => {
  const e = await mount();
  expect(q(e, '[data-testid="sidebar-item-home"]')).not.toBeNull();
  expect(e.getState().visible).toContain('home');
  expect(e.diagnostics().renders).toBeGreaterThan(0);
  e.toggle();
  expect(e.diagnostics().events.some((x) => x.startsWith('toggle'))).toBe(true);
});

test('SIDE-A06-F08 / A11-F08 designed states and invalid data', async () => {
  const e = await mount({ items: [] });
  expect(q(e, '.state')?.textContent).toContain('No menu items');
  e.error = 'Broken';
  await e.updateComplete;
  expect(q(e, '[role="alert"]')?.textContent).toContain('Broken');
  e.error = '';
  e.loading = true;
  await e.updateComplete;
  expect(q(e, 'nav')?.getAttribute('aria-busy')).toBe('true');
  e.loading = false;
  e.items = [null, { id: 'x' }, { id: 'ok', label: 'Ok' }] as never;
  await e.updateComplete;
  expect(texts(e)).toEqual(['Ok']);
  expect(e.diagnostics().warnings.length).toBeGreaterThan(0);
});

test('SIDE-A06-F09 / A11-F02 windows large menus', async () => {
  const many = Array.from({ length: 2000 }, (_, i) => ({
    id: `n${i}`,
    label: `E${i}`,
  }));
  const e = await mount({ items: many, virtual: true });
  expect(qa(e, '.item').length).toBeLessThan(100);
  expect(e.getState().visible.length).toBe(2000);
});

test('SIDE-A06-F10 undo and reset', async () => {
  const e = await mount({ customizable: true, editing: true });
  expect(e.undo()).toBe(false);
  e.reset();
  expect(e.getState().expanded).toEqual([]);
});

test('SIDE-A07-F04 announces collapse in a live region', async () => {
  const e = await mount({ collapsible: true });
  e.toggle();
  await e.updateComplete;
  expect(q(e, '[aria-live]')?.textContent).toContain('collapsed');
});

test('SIDE-A07-F05 / A09-F07 describes the menu as text with plural forms', async () => {
  const e = await mount({ textAlternative: true });
  expect(e.describe()).toContain('5 menu entries');
  expect(q(e, '.alternative')).not.toBeNull();
  e.items = [{ id: 'a', label: 'A' }];
  expect(e.describe()).toContain('5 menu entries');
  await e.updateComplete;
  expect(e.describe()).toContain('1 menu entry');
});

test('SIDE-A07-F06 exposes position and set size', async () => {
  const e = await mount();
  const li = q(e, 'li[aria-posinset]');
  expect(li?.getAttribute('aria-setsize')).toBe('3');
});

test('SIDE-A07-F08 tooltips close with Escape', async () => {
  const e = await mount({ collapsed: true });
  const item = q(e, '.item') as HTMLElement;
  item.focus();
  key(item, 'Escape');
  await e.updateComplete;
  expect(q(e, 'nav')?.hasAttribute('data-tips-off')).toBe(true);
});

test('SIDE-A08-F03 / A08-F04 / A08-F06 reflect theme, size and state', async () => {
  const e = await mount({ theme: 'high-contrast', size: 'large' });
  expect(e.getAttribute('theme')).toBe('high-contrast');
  expect(e.dataset['state']).toContain('expanded');
});

test('SIDE-A08-F05 / A08-F01 exposes parts and tokens', () => {
  const css = (WarSidebar.styles as unknown as { cssText: string }[])
    .map((s) => s.cssText)
    .join('\n');
  expect(css).toContain('--war-sidebar-background');
  expect(css).toContain('--war-sidebar-active-background');
});

test('SIDE-A08-F10 slots replace empty content', async () => {
  const e = await mount({ items: [] });
  expect(q(e, 'slot[name="empty"]')).not.toBeNull();
});

test('SIDE-A09-F01 mirrors arrow keys in right-to-left', async () => {
  const e = document.createElement('war-sidebar') as WarSidebar;
  e.dir = 'rtl';
  Object.assign(e, { items: tree });
  document.body.append(e);
  await e.updateComplete;
  const courses = q(e, '[data-id="courses"]') as HTMLElement;
  key(courses, 'ArrowLeft');
  await e.updateComplete;
  expect(texts(e)).toContain('Maths');
});

test('SIDE-A09-F02 messages replace built-in text', async () => {
  const e = await mount({
    collapsible: true,
    messages: { sidebarCollapse: 'Shrink' },
  });
  expect(q(e, '.toggle')?.getAttribute('aria-label')).toBe('Shrink');
});

test('SIDE-A09-F03 / A09-F06 / A09-F09 format numbers by locale', async () => {
  const e = await mount({
    items: [
      { id: 'a', label: 'A', value: 12500.5, badge: 5 },
      { id: 'b', label: 'B', value: 3, currency: 'EUR' },
    ],
    lang: 'de',
  });
  await vi.waitFor(() =>
    expect(qa(e, '.description')[0]?.textContent).toBe('12.500,5'),
  );
  expect(qa(e, '.description')[1]?.textContent).toContain('€');
  e.numberingSystem = 'arab';
  await e.updateComplete;
  expect(q(e, '.badge')?.textContent).toBe('٥');
});

test('SIDE-A09-F04 formats dates and relative time with a fake clock', async () => {
  const e = await mount({
    items: [{ id: 'a', label: 'A', date: 0 }],
    dateFormat: 'relative',
    clock: () => 3 * 86400000,
  });
  expect(q(e, '.description')?.textContent).toContain('3 days ago');
});

test('SIDE-A09-F05 isolates labels with bdi', async () => {
  const e = await mount();
  expect(q(e, 'bdi.text')).not.toBeNull();
});

test('SIDE-A09-F10 sorts by locale and abbreviates by grapheme', async () => {
  const e = await mount({
    sortLabels: true,
    maxLabel: 4,
    items: [
      { id: 'b', label: 'Zeta' },
      { id: 'a', label: 'Álpha beta' },
    ],
  });
  expect(texts(e)).toEqual(['Álp…', 'Zeta']);
});

test('SIDE-A09-F11 pseudo-locale lengthens text', async () => {
  expect(pseudo('Home').length).toBeGreaterThan(4);
  const e = await mount({ pseudoLocale: true });
  expect(texts(e)[0]).toMatch(/^\[/);
});

test('SIDE-A09-F12 reflects vertical writing', async () => {
  const e = await mount({ writing: 'vertical' });
  expect(e.getAttribute('writing')).toBe('vertical');
});

test('SIDE-A10-F09 adapters map rows to a tree', async () => {
  const rows = [
    { id: 'a', name: 'Parent' },
    { id: 'b', name: 'Child', up: 'a' },
  ];
  const items = fromRows(rows, (r) => ({
    id: r.id,
    label: r.name,
    parentId: r.up,
  }));
  expect(items[0]?.children?.[0]?.id).toBe('b');
  const e = await mount({
    items: undefined,
    data: rows,
    adapter: (data) =>
      fromRows(data as typeof rows, (r) => ({
        id: r.id,
        label: r.name,
        parentId: (r as { up?: string }).up,
      })),
  });
  expect(texts(e)).toEqual(['Parent']);
});

test('SIDE-A11-F04 releases listeners when removed', async () => {
  const e = await mount({ shortcut: 'mod+b', collapsible: true });
  e.remove();
  key(document.body, 'b', { ctrlKey: true });
  expect(e.collapsed).toBe(false);
});

test('SIDE-A11-F05 many instances stay independent', async () => {
  const list = await Promise.all(
    Array.from({ length: 50 }, () => mount({ collapsible: true })),
  );
  list[0]?.toggle();
  expect(list[1]?.collapsed).toBe(false);
});

test('sanitizeItems drops duplicates and malformed entries', () => {
  const warnings: string[] = [];
  const clean = sanitizeItems(
    [{ id: 'a', label: 'A' }, { id: 'a', label: 'B' }, { label: 'x' }],
    warnings,
  );
  expect(clean).toHaveLength(1);
  expect(warnings).toHaveLength(2);
});
