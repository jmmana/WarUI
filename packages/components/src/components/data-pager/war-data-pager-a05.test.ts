import { afterEach, expect, test } from 'vitest';
import { WarDataPager } from './war-data-pager.js';

async function make(
  attrs: Record<string, string> = {},
  props: Record<string, unknown> = {},
): Promise<WarDataPager> {
  const el = new WarDataPager();
  for (const [name, value] of Object.entries(attrs))
    el.setAttribute(name, value);
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const find = (el: WarDataPager, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector);
const css = () =>
  (WarDataPager.styles as unknown as { cssText: string }[])
    .map((s) => s.cssText)
    .join('');

afterEach(() => {
  document.body.replaceChildren();
});

test('DATAP-A05-F01 names the landmark', async () => {
  const title = document.createElement('h2');
  title.id = 'dp-title';
  title.textContent = 'Orders';
  document.body.append(title);
  const el = await make({ total: '95', 'aria-labelledby': 'dp-title' });
  expect(find(el, 'nav')!.getAttribute('aria-label')).toBe('Orders');
  expect(el.accessibleDescription).toContain('10');
});

test('DATAP-A05-F02 lists the key map', async () => {
  const el = await make({ total: '95', shortcuts: '' });
  expect(el.keymap.map((k) => k.action)).toContain('next');
});

test('DATAP-A05-F03 focuses the current page', async () => {
  const el = await make({ total: '95', numbered: '' });
  el.focus();
  expect(el.shadowRoot!.activeElement?.getAttribute('aria-current')).toBe(
    'page',
  );
});

test('DATAP-A05-F04 announces by level', async () => {
  const el = await make({ total: '95' });
  const seen: string[] = [];
  el.addEventListener('war-announce', (e) =>
    seen.push((e as CustomEvent<{ message: string }>).detail.message),
  );
  el.next();
  await el.updateComplete;
  el.announceLevel = 'off';
  el.next();
  await el.updateComplete;
  expect(seen).toHaveLength(1);
});

test('DATAP-A05-F05 offers a text alternative', async () => {
  const el = await make({ total: '95', 'text-alternative': '' });
  expect(find(el, '[part="description"]')!.textContent).toBe(el.describe());
});

test('DATAP-A05-F06 numbers items in their set', async () => {
  const el = await make({ total: '95', numbered: '' });
  const current = find(el, 'button[aria-current="page"]')!;
  expect(current.getAttribute('aria-posinset')).toBe('1');
  expect(current.getAttribute('aria-setsize')).toBe('10');
});

test('DATAP-A05-F07 lists keyboard alternatives', async () => {
  const el = await make({ total: '95' });
  expect(el.keyboardAlternatives.length).toBeGreaterThan(1);
});

test('DATAP-A05-F08 shows the tooltip on focus and closes with Escape', async () => {
  const el = await make({ total: '95', tooltip: '' });
  const nav = find(el, 'nav')!;
  nav.dispatchEvent(new Event('focusin'));
  await el.updateComplete;
  expect(find(el, '[part="tooltip"]')).not.toBeNull();
  nav.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  await el.updateComplete;
  expect(find(el, '[part="tooltip"]')).toBeNull();
});

test('DATAP-A05-F09 has forced-colours styles', () => {
  expect(css()).toContain('forced-colors: active');
});

test('DATAP-A05-F10 reflects the motion preference', async () => {
  const el = await make({ total: '95', motion: 'reduce' });
  expect(el.getAttribute('motion')).toBe('reduce');
  expect(css()).toContain("[motion='reduce']");
});

test('DATAP-A05-F11 enlarges touch targets', async () => {
  const el = await make({ total: '95', 'touch-targets': '', size: 'lg' });
  expect(el.touchTargets).toBe(true);
  expect(el.size).toBe('lg');
});

test('DATAP-A05-F12 summarises the change', async () => {
  const el = await make({ total: '95' });
  expect(el.describeChanges()).toBe('');
  el.next();
  expect(el.changeSummary).toBe('Page changed from 1 to 2');
});
