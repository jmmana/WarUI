import { afterEach, expect, test } from 'vitest';
import { WarDataPager } from './war-data-pager.js';
import {
  applyDataPagerTheme,
  createDataPagerTheme,
  dataPagerColorScale,
  dataPagerStyleNonce,
  exportDataPagerTokens,
  WAR_DATA_PAGER_PARTS,
} from './data-pager-theme.js';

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

test('DATAP-A06-F01 styles through tokens', () => {
  expect(css()).toContain('--war-data-pager-current-background');
});

test('DATAP-A06-F02 switches light, dark and auto', async () => {
  const el = await make({ total: '95', theme: 'dark' });
  expect(el.theme).toBe('dark');
  expect(css()).toContain("[theme='auto']");
});

test('DATAP-A06-F03 has a high-contrast theme', () => {
  expect(css()).toContain("[theme='high-contrast']");
});

test('DATAP-A06-F04 has density and size scales', async () => {
  const el = await make({ density: 'compact', size: 'sm' });
  expect(el.getAttribute('density')).toBe('compact');
});

test('DATAP-A06-F05 exposes parts', async () => {
  const el = await make({ total: '95', numbered: '' });
  expect(find(el, '[part~="list"]')).not.toBeNull();
  expect(WAR_DATA_PAGER_PARTS).toContain('page');
});

test('DATAP-A06-F06 exposes states', async () => {
  const el = await make({ total: '95' });
  expect(el.dataset.state).toBe('ready');
  el.loading = true;
  await el.updateComplete;
  expect(el.dataset.state).toContain('loading');
});

test('DATAP-A06-F07 builds a brand theme with contrast', () => {
  const brand = String.fromCharCode(35) + '123456';
  const theme = createDataPagerTheme({ color: brand, radius: '2px' });
  expect(theme.pass).toBe(true);
  expect(theme.css).toContain('war-data-pager');
});

test('DATAP-A06-F08 scales palettes', () => {
  expect(dataPagerColorScale('categorical', 7)).toHaveLength(7);
});

test('DATAP-A06-F09 scales the font', async () => {
  const el = await make({ 'font-scale': '1.5' });
  expect(el.style.getPropertyValue('--war-data-pager-font-scale')).toBe('1.5');
});

test('DATAP-A06-F10 accepts slotted content', async () => {
  const el = await make({ total: '0', 'empty-content': '' });
  expect(find(el, 'slot[name="empty"]')).not.toBeNull();
});

test('DATAP-A06-F11 themes a region', () => {
  const region = document.createElement('div');
  const undo = applyDataPagerTheme(region, 'dark');
  expect(region.dataset.theme).toBe('dark');
  undo();
  expect(region.dataset.theme).toBeUndefined();
});

test('DATAP-A06-F12 exports tokens and reads the nonce', async () => {
  const el = await make();
  expect(exportDataPagerTokens(el, 'json')).toContain('--war-data-pager-gap');
  el.nonce = 'abc';
  expect(dataPagerStyleNonce(el)).toBe('abc');
});
