import { afterEach, expect, test } from 'vitest';
import { WarBreadcrumb, type WarBreadcrumbItem } from './war-breadcrumb.js';

const trail: WarBreadcrumbItem[] = [
  { label: 'Home', href: '/', id: 'home' },
  { label: 'Shop', href: '/shop', id: 'shop' },
  { label: 'Shoes' },
];

async function mount(setup: (el: WarBreadcrumb) => void = () => undefined) {
  const el = new WarBreadcrumb();
  el.items = trail;
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const part = (el: WarBreadcrumb, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector);

afterEach(() => document.body.replaceChildren());

test('BREA-A08-F01 applies known tokens, ignores unknown ones and reads defaults', async () => {
  const el = await mount((e) => {
    e.tokens = { 'link-color': 'var(--war-color-info)', bogus: 'x' };
  });
  expect(el.getToken('link-color')).toBe('var(--war-color-info)');
  expect(el.getToken('bogus')).toBeUndefined();
  expect(el.style.getPropertyValue('--war-breadcrumb-bogus')).toBe('');
  el.tokens = {};
  await el.updateComplete;
  expect(el.style.getPropertyValue('--war-breadcrumb-link-color')).toBe('');
});

test('BREA-A08-F02 themes reflect and fire themechange', async () => {
  const el = await mount();
  const seen: string[] = [];
  el.addEventListener('themechange', (e) =>
    seen.push((e as CustomEvent<{ theme: string }>).detail.theme),
  );
  el.setTheme('dark');
  await el.updateComplete;
  expect(el.getAttribute('theme')).toBe('dark');
  expect(seen).toEqual(['dark']);
});

test('BREA-A08-F03 high contrast theme is selectable', async () => {
  const el = await mount((e) => (e.theme = 'high-contrast'));
  expect(el.getAttribute('theme')).toBe('high-contrast');
});

test('BREA-A08-F04 density presets set density tokens', async () => {
  const el = await mount((e) => (e.density = 'compact'));
  expect(el.style.getPropertyValue('--war-breadcrumb-density-gap')).toBe(
    '0.25em',
  );
  el.density = 'spacious';
  await el.updateComplete;
  expect(el.style.getPropertyValue('--war-breadcrumb-density-gap')).toBe(
    '0.875em',
  );
});

test('BREA-A08-F05 exposes parts and the data-current marker', async () => {
  const el = await mount();
  expect(part(el, '[part="link"]')).not.toBeNull();
  expect(el.shadowRoot!.querySelectorAll('li[data-current]')).toHaveLength(1);
  expect(part(el, 'li:last-child')!.hasAttribute('data-current')).toBe(true);
});

test('BREA-A08-F06 underline policy reflects', async () => {
  const el = await mount((e) => (e.underline = 'hover'));
  expect(el.getAttribute('underline')).toBe('hover');
});

test('BREA-A08-F07 brand colour derives link tokens at runtime', async () => {
  const el = await mount((e) => (e.brandColor = 'var(--war-color-info)'));
  expect(el.style.getPropertyValue('--war-breadcrumb-link-color')).toContain(
    'color-mix',
  );
  el.brandColor = '';
  await el.updateComplete;
  expect(el.style.getPropertyValue('--war-breadcrumb-link-color')).toBe('');
});

test('BREA-A08-F08 setTheme switches at runtime with an optional transition', async () => {
  const el = await mount((e) => (e.themeTransition = true));
  el.setTheme('light');
  await el.updateComplete;
  expect(el.hasAttribute('data-theme-transition')).toBe(true);
  expect(el.theme).toBe('light');
});

test('BREA-A08-F09 themes are scoped per instance', async () => {
  const a = await mount((e) => (e.theme = 'dark'));
  const b = await mount((e) => (e.theme = 'light'));
  expect([a.getAttribute('theme'), b.getAttribute('theme')]).toEqual([
    'dark',
    'light',
  ]);
});

test('BREA-A08-F10 typography tokens and inheritFont', async () => {
  const el = await mount((e) => {
    e.tokens = { 'font-size': '14px' };
    e.inheritFont = true;
  });
  expect(el.getToken('font-size')).toBe('14px');
  expect(el.hasAttribute('inherit-font')).toBe(true);
});

test('BREA-A08-F11 separator and icon tokens', async () => {
  const el = await mount((e) => {
    e.tokens = { 'separator-size': '1.5em', 'icon-size': '2em' };
  });
  expect(el.getToken('--war-breadcrumb-separator-size')).toBe('1.5em');
  expect(el.getToken('icon-size')).toBe('2em');
});

test('BREA-A08-F12 exports and imports a versioned theme', async () => {
  const a = await mount((e) => {
    e.tokens = { radius: '1px' };
    e.theme = 'dark';
  });
  const text = a.exportTheme();
  const b = await mount();
  expect(b.importTheme(text)).toBe(true);
  expect(b.theme).toBe('dark');
  expect(b.tokens).toEqual({ radius: '1px' });
  expect(b.importTheme('{"themeVersion":99}')).toBe(false);
  expect(b.importTheme('not json')).toBe(false);
  expect(b.themeVersion).toBe(1);
});
