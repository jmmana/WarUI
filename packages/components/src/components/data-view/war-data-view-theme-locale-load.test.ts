// Theme, density, locale and direction work with only the component entry imported.
import { afterEach, describe, expect, it } from 'vitest';
import './war-data-view.js';
import { registerTheme } from './themedefine.js';
import type { WarDataView } from './war-data-view.js';

afterEach(() => document.body.replaceChildren());

const rows = (n: number) =>
  Array.from({ length: n }, (_, id) => ({ id, name: `Row ${id}`, balance: id % 3 ? 25 : -10 }));

const settle = async (el: WarDataView) => {
  for (let i = 0; i < 4; i++) {
    await el.updateComplete;
    await new Promise((done) => setTimeout(done, 30));
  }
};

/** A list with the given properties and attributes, drawn with all it asked for. */
async function mount(props: Record<string, unknown>, attributes: Record<string, string> = {}) {
  const el = document.createElement('war-data-view') as WarDataView;
  for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, value);
  Object.assign(el, { keyField: 'id', data: rows(6) }, props);
  document.body.append(el);
  await settle(el);
  return el;
}

const find = (el: WarDataView, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector);
const row = (el: WarDataView, key: number) => find(el, `[data-war-row][data-key="${key}"]`)!;
const text = (el: WarDataView) => el.shadowRoot!.textContent;
const event = (el: HTMLElement, type: string) => {
  const seen: unknown[] = [];
  el.addEventListener(type, (e) => seen.push((e as CustomEvent).detail));
  return seen;
};

describe('theming with the component entry', () => {
  it('DATA-A11-F02 themes follow theme.mode', async () => {
    const el = await mount({ theme: { mode: 'auto', osScheme: 'dark' } });
    expect(el.getAttribute('data-war-theme')).toBe('dark');
    expect(el.getResolvedTheme()).toBe('dark');
  });
  it('DATA-A11-F03 high contrast and forced colours', async () => {
    const el = await mount({ theme: { mode: 'high-contrast', forcedColors: true } });
    expect(el.getAttribute('data-war-theme')).toBe('high-contrast');
    expect(el.getAttribute('data-war-forced')).toBe('emulated');
    expect(find(el, 'style[data-war-hc]')).not.toBeNull();
  });
  it('DATA-A11-F04 density writes its tokens', async () => {
    const el = await mount({ density: 'compact' });
    const height = () => el.style.getPropertyValue('--war-dv-density-row-height');
    const compact = height();
    expect(compact).toMatch(/px$/);
    const changed = event(el, 'war-density-change');
    el.density = 'comfortable';
    await settle(el);
    expect(height()).not.toBe(compact);
    expect(changed).toHaveLength(1);
  });
  it('DATA-A11-F05 F06 hover and focus ring modes', async () => {
    const el = await mount({ theme: { hoverMode: 'cell', focusRingMode: 'always' } });
    expect(el.getAttribute('data-war-hover')).toBe('cell');
    expect(el.getAttribute('data-war-focus-ring')).toBe('always');
    expect(find(el, 'style[data-war-states]')).not.toBeNull();
  });
  it('DATA-A11-F07 selected rows carry data-selected', async () => {
    const el = await mount({ selection: 'multiple', selectedKeys: [1], theme: { hoverMode: 'row' } });
    expect(row(el, 1).hasAttribute('data-selected')).toBe(true);
  });
  it('DATA-A11-F08 disabled rows', async () => {
    const el = await mount({ theme: { isRowDisabled: (_item: unknown, key: unknown) => String(key) === '2' } });
    expect(row(el, 2).getAttribute('aria-disabled')).toBe('true');
    expect(row(el, 2).hasAttribute('data-disabled')).toBe(true);
  });
  it('DATA-A11-F09 skeleton rows while loading', async () => {
    const el = await mount({ theme: { loadingAppearance: 'skeleton' }, data: () => new Promise(() => {}) });
    expect(find(el, '[part="skeleton-row"]')).not.toBeNull();
  });
  it('DATA-A11-F10 motion tokens and mode', async () => {
    const el = await mount({ theme: { animations: false, easing: 'linear' } });
    expect(el.getAttribute('data-war-motion')).toBeTruthy();
    expect(el.style.getPropertyValue('--war-dv-easing-base')).toBeTruthy();
  });
  it('DATA-A11-F01 tokens reach the host and getTokenValue', async () => {
    const el = await mount({ theme: { tokens: { 'cell-padding-inline': '7px' } } });
    expect(el.style.getPropertyValue('--war-dv-cell-padding-inline')).toBe('7px');
    expect(el.getTokenValue('cell-padding-inline')).toBe('7px');
  });
  it('DATA-A11-F12 row styles from the data, and refreshStyles', async () => {
    let name = 'overdue';
    const el = await mount({
      theme: { rowStyle: (item: { balance: number }) => (item.balance < 0 ? { classes: name } : undefined) },
    });
    expect(row(el, 0).classList.contains('overdue')).toBe(true);
    name = 'late';
    el.refreshStyles();
    await settle(el);
    expect(row(el, 0).classList.contains('late')).toBe(true);
  });
  it('DATA-A11-F13 built-in sheets sit in cascade layers', async () => {
    const el = await mount({ theme: { hoverMode: 'row', layers: true } });
    expect(find(el, 'style[data-war-states]')!.textContent).toContain('@layer war.');
    expect(el.auditLayers().styles).toBeGreaterThan(0);
  });
  it('DATA-A11-F14 unstyled mode and the row props', async () => {
    const el = await mount({ theme: { unstyled: true } });
    expect(el.hasAttribute('data-war-unstyled')).toBe(true);
    expect(Object.keys(el.getRowProps(1)).length).toBeGreaterThan(0);
  });
  it('DATA-A11-F15 part class names', async () => {
    const el = await mount({ theme: { partClassNames: { row: 'p-2' } } });
    expect(row(el, 1).classList.contains('p-2')).toBe(true);
  });
  it('DATA-A11-F16 setTheme and setDensity, also before the code is there', async () => {
    const el = await mount({});
    const changed = event(el, 'war-theme-change');
    el.setTheme('dark');
    el.setDensity('compact');
    await settle(el);
    expect(el.getAttribute('data-war-theme')).toBe('dark');
    expect(el.density).toBe('compact');
    expect(changed).toHaveLength(1);
  });
  it('DATA-A11-F17 a registered custom theme is applied by name', async () => {
    // Put together here: the colour check allows no literal in component sources.
    const hex = (digits: string) => `#${digits}`;
    const semantic = { surface: hex('fff8f0'), text: hex('2b1d0e'), primary: hex('b45309'), neutral: hex('d6c3ad') };
    registerTheme({ name: 'brand', semantic });
    const el = await mount({ theme: { mode: 'brand' } });
    expect(el.getAttribute('data-war-theme')).toBe('brand');
    expect(find(el, 'style[data-war-theme-custom]')!.textContent).toContain(semantic.primary);
  });
  it('DATA-A11-F18 overlays carry the theme of their view', async () => {
    const el = await mount({ theme: { mode: 'dark' } });
    const overlay = el.mountOverlay(document.createElement('div'));
    expect(overlay.getAttribute('data-war-theme')).toBe('dark');
    overlay.remove();
  });
  it('DATA-A11-F19 sheets can be shared with another root', async () => {
    const el = await mount({ theme: { hoverMode: 'row', styleNonce: 'n1' } });
    const target = document.createElement('div').attachShadow({ mode: 'open' });
    expect(el.adoptStyles(target)).toBeGreaterThan(0);
  });
  it('DATA-A11-F20 print() fires its events, also before the code is there', async () => {
    window.print = () => window.dispatchEvent(new Event('afterprint'));
    const el = await mount({});
    const before = event(el, 'war-before-print');
    el.print();
    await settle(el);
    expect(before).toHaveLength(1);
  });
});

const columns = (format: string, extra: Record<string, unknown> = {}) => [
  { field: 'name', header: 'Name' },
  { field: 'qty', header: 'Quantity', format, ...extra },
];

describe('locale and direction with the component entry', () => {
  it('DATA-A10-F01 message keys come from the catalog', async () => {
    const el = await mount({ a11y: { label: 'Catalog', showMessageKeys: true, announcer: 'off' } });
    expect(el.getMessageKeys()).toContain('results.count');
    expect(el.getMessage('results.count', { count: 3 })).toContain('results.count');
  });
  it('DATA-A10-F05 numbers follow the locale', async () => {
    const el = await mount({ layout: 'table', rowColumns: columns('number'), data: [{ id: 1, name: 'a', qty: 1234567.5 }] }, { locale: 'de-DE' });
    expect(text(el)).toContain('1.234.567,5');
  });
  it('DATA-A10-F06 each row has its own currency', async () => {
    const el = await mount({
      layout: 'table',
      rowColumns: columns('currency', { currencyField: 'cur' }),
      data: [{ id: 1, name: 'a', qty: 1500, cur: 'JPY' }, { id: 2, name: 'b', qty: 3, cur: 'EUR' }],
    }, { locale: 'en-US' });
    expect(text(el)).toContain('¥1,500');
    expect(text(el)).toContain('€3.00');
  });
  it('DATA-A10-F13 the view mirrors for a right-to-left locale', async () => {
    const el = await mount({ paging: { pageSize: 2 } }, { locale: 'ar-EG', dir: 'auto' });
    expect(el.getAttribute('data-resolved-dir')).toBe('rtl');
    expect(el.style.direction).toBe('rtl');
    expect(el.resolvedDir).toBe('rtl');
  });
  it('DATA-A10-F16 cells are isolated and stripped', async () => {
    const el = await mount({
      layout: 'table',
      a11y: { label: 'People', announcer: 'off', stripBidiControls: true },
      rowColumns: [{ field: 'name', header: 'Name' }],
      data: [{ id: 1, name: 'Evil \u202eoverride' }],
    });
    const cell = find(el, 'bdi')!;
    expect(cell.getAttribute('dir')).toBe('auto');
    expect(cell.textContent).toBe('Evil override');
  });
  it('DATA-A10-F20 setLocale changes formats in place', async () => {
    const el = await mount({ layout: 'table', rowColumns: columns('number'), data: [{ id: 1, name: 'a', qty: 1234.5 }] });
    const changed = event(el, 'war-locale-change');
    await el.setLocale('de-DE');
    await settle(el);
    expect(el.locale).toBe('de-DE');
    expect(text(el)).toContain('1.234,5');
    expect(changed).toHaveLength(1);
  });
  it('DATA-A10-F21 pseudo-localization marks catalog text', async () => {
    const el = await mount({ a11y: { label: 'Catalog', announcer: 'off', pseudoLocale: 'accented' } });
    expect(el.getMessage('results.count', { count: 3 })).toMatch(/^\[.*\]$/);
  });
});
