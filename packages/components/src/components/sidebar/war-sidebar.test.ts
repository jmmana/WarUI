// @vitest-environment happy-dom
import { afterEach, expect, test, vi } from 'vitest';
import { WarSidebar, type WarSidebarItem } from './war-sidebar.js';

const items: WarSidebarItem[] = [
  { id: 'home', label: 'Home', href: '/', icon: 'H' },
  { id: 'users', label: 'Users', href: '/users', group: 'Admin' },
  { id: 'soon', label: 'Reports', group: 'Admin', disabled: true },
  { id: 'secret', label: 'Secret', hidden: true },
];

async function mount(props: Partial<WarSidebar> = {}, markup = '') {
  const element = document.createElement('war-sidebar') as WarSidebar;
  element.innerHTML = markup;
  Object.assign(element, { items: markup ? undefined : items, ...props });
  document.body.append(element);
  await element.updateComplete;
  return element;
}
const root = (element: WarSidebar) => element.shadowRoot as ShadowRoot;
const links = (element: WarSidebar) => [
  ...root(element).querySelectorAll<HTMLElement>('.item:not(.toggle)'),
];
const labels = (element: WarSidebar) =>
  links(element).map((link) => link.querySelector('.text')?.textContent);
const key = (target: EventTarget, name: string) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: name,
      bubbles: true,
      cancelable: true,
    }),
  );
const click = (element: Element, init: MouseEventInit = {}) => {
  const event = new MouseEvent('click', {
    bubbles: true,
    cancelable: true,
    ...init,
  });
  element.dispatchEvent(event);
  return event;
};

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

test('SIDE-A01-F01 builds items from markup and data', async () => {
  const element = await mount(
    {},
    '<a href="/a" data-id="a">A</a><button data-id="b">B</button>',
  );
  expect(labels(element)).toEqual(['A', 'B']);
  element.items = items;
  await element.updateComplete;
  expect(labels(element)).toEqual(['Home', 'Users', 'Reports']);
});

test('SIDE-A01-F02 groups items under headings', async () => {
  const element = await mount();
  const list = root(element).querySelectorAll('ul')[1] as HTMLElement;
  const id = list.getAttribute('aria-labelledby') as string;
  expect(root(element).getElementById(id)?.textContent?.trim()).toBe('Admin');
  expect(list.querySelectorAll('li')).toHaveLength(2);
});

test('SIDE-A01-F04 and F05 project header and footer areas', async () => {
  const element = await mount(
    { items },
    '<b slot="header">Brand</b><i slot="footer">User</i>',
  );
  element.items = items;
  for (const name of ['header', 'footer']) {
    const slot = root(element).querySelector<HTMLSlotElement>(
      `slot[name="${name}"]`,
    );
    expect(slot?.assignedElements()).toHaveLength(1);
  }
});

test('SIDE-A01-F06 renders icons, images and avatars safely', async () => {
  const element = await mount({
    items: [
      { id: 'a', label: 'A', icon: 'I' },
      { id: 'b', label: 'B', image: '/me.png', avatar: true },
      { id: 'c', label: 'C', image: 'javascript:alert(1)' },
    ],
  });
  expect(root(element).querySelector('.icon')?.textContent).toContain('I');
  expect(root(element).querySelectorAll('img')).toHaveLength(1);
  expect(root(element).querySelector('img[data-avatar]')).not.toBeNull();
  expect(root(element).querySelector('slot[name="icon-a"]')).not.toBeNull();
});

test('SIDE-A01-F09 disables and hides items', async () => {
  const element = await mount();
  const navigate = vi.fn();
  element.addEventListener('war-navigate', navigate);
  const soon = links(element)[2] as HTMLElement;
  expect(soon.getAttribute('aria-disabled')).toBe('true');
  click(soon);
  expect(navigate).not.toHaveBeenCalled();
  expect(labels(element)).not.toContain('Secret');
});

test('SIDE-A02-F01 collapses to icons with names and tooltips', async () => {
  const element = await mount({ collapsible: true });
  const toggle = vi.fn();
  element.addEventListener('war-toggle', toggle);
  root(element).querySelector<HTMLElement>('.toggle')?.click();
  await element.updateComplete;
  expect(element.collapsed).toBe(true);
  expect(links(element)[1]?.getAttribute('aria-label')).toBe('Users');
  expect(links(element)[1]?.querySelector('.tooltip')?.textContent).toBe(
    'Users',
  );
  expect(toggle).toHaveBeenCalledOnce();
});

test('SIDE-A02-F03 closes the overlay from the backdrop', async () => {
  const element = await mount({ overlay: true, open: true });
  root(element).querySelector<HTMLElement>('.backdrop')?.click();
  await element.updateComplete;
  expect(element.open).toBe(false);
  expect(root(element).querySelector('.backdrop')).toBeNull();
});

test('SIDE-A03-F01 highlights the active item', async () => {
  const element = await mount({ active: 'users' });
  expect(links(element)[1]?.getAttribute('aria-current')).toBe('page');
  element.active = '';
  element.currentPath = '/';
  await element.updateComplete;
  expect(links(element)[0]?.getAttribute('aria-current')).toBe('page');
});

test('SIDE-A03-F02 renders links and lets a router take over', async () => {
  const element = await mount();
  const link = links(element)[1] as HTMLElement;
  expect(link.getAttribute('href')).toBe('/users');
  element.addEventListener('war-navigate', (event) => event.preventDefault());
  expect(click(link).defaultPrevented).toBe(true);
  expect(click(link, { metaKey: true }).defaultPrevented).toBe(false);
});

test('SIDE-A04-F03 becomes an overlay below the breakpoint', async () => {
  let listener = () => {};
  const media = {
    matches: true,
    addEventListener: (_: string, next: () => void) => (listener = next),
    removeEventListener: () => {},
  };
  vi.spyOn(window, 'matchMedia').mockReturnValue(
    media as unknown as MediaQueryList,
  );
  const element = await mount({ breakpoint: 768 });
  const nav = () => root(element).querySelector('nav') as HTMLElement;
  expect(nav().hasAttribute('data-overlay')).toBe(true);
  media.matches = false;
  listener();
  await element.updateComplete;
  expect(nav().hasAttribute('data-overlay')).toBe(false);
});

test('SIDE-A07-F01 is a named navigation landmark', async () => {
  const element = await mount({ label: 'Main' });
  expect(root(element).querySelector('nav')?.getAttribute('aria-label')).toBe(
    'Main',
  );
});

test('SIDE-A07-F02 moves with arrows, Home and End', async () => {
  const element = await mount();
  const [home, users] = links(element) as [HTMLElement, HTMLElement];
  home.focus();
  key(home, 'ArrowDown');
  expect(root(element).activeElement).toBe(users);
  key(users, 'ArrowDown');
  expect(root(element).activeElement).toBe(home);
  key(home, 'End');
  expect(root(element).activeElement).toBe(users);
});

test('SIDE-A07-F03 moves focus into the overlay and restores it', async () => {
  const opener = document.body.appendChild(document.createElement('button'));
  const element = await mount({ overlay: true });
  opener.focus();
  element.open = true;
  await element.updateComplete;
  expect(root(element).activeElement).toBe(links(element)[0]);
  key(document, 'Escape');
  await element.updateComplete;
  expect(element.open).toBe(false);
  expect(document.activeElement).toBe(opener);
});

test('SIDE-A08-F02 paints only with theme tokens', () => {
  const css = (WarSidebar.styles as unknown as { cssText: string }[])
    .map((sheet) => sheet.cssText)
    .join('\n');
  expect(css).toContain('var(--war-color-surface)');
  expect(css).toContain('var(--war-color-primary)');
});
