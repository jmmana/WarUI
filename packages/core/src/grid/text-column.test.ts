import { expect, it } from 'vitest';
import { GridConfigError } from './create-grid.js';
import { createTextColumn } from './text-column.js';

it('renders HTML-like strings literally through textContent', () => {
  const column = createTextColumn();
  const el = document.createElement('div');
  column.renderCell(el, '<img src=x onerror=alert(1)>');
  expect(el.textContent).toBe('<img src=x onerror=alert(1)>');
  expect(el.querySelector('img')).toBeNull();
});

it('shows a muted placeholder announced as empty for null, undefined and empty string', () => {
  const column = createTextColumn({ emptyPlaceholder: 'n/a' });
  for (const value of [null, undefined, '']) {
    const el = document.createElement('div');
    column.renderCell(el, value);
    expect(el.dataset.empty).toBe('true');
    expect(el.querySelector('[aria-hidden=true]')?.textContent).toBe('n/a');
    expect(el.textContent).toContain('empty');
    expect(el.style.color).toContain('--war-grid-muted');
    expect(column.getDisplay(value).label).toBe('empty');
  }
  const el = document.createElement('div');
  column.renderCell(el, '   ');
  expect(el.dataset.empty).toBeUndefined();
  expect(el.textContent).toBe('   ');
});

it('coerces non-strings and honours a formatter', () => {
  expect(createTextColumn().getDisplay(42).text).toBe('42');
  expect(
    createTextColumn({ formatter: (v) => `#${String(v)}` }).getDisplay(7).text,
  ).toBe('#7');
});

it('sets ellipsis, clip and wrap styles and the title tooltip', () => {
  const ellipsis = createTextColumn();
  expect(ellipsis.getCellStyle()).toMatchObject({ textOverflow: 'ellipsis' });
  const el = document.createElement('div');
  ellipsis.renderCell(el, 'long text');
  expect(el.title).toBe('long text');
  document.body.append(el);
  ellipsis.syncTitle(el);
  expect(el.hasAttribute('title')).toBe(false);
  el.remove();
  expect(
    createTextColumn({ textOverflow: 'clip' }).getCellStyle(),
  ).toMatchObject({
    textOverflow: 'clip',
  });
  const wrap = createTextColumn({ wrapText: true, autoRowHeight: true });
  expect(wrap.getCellStyle()).toMatchObject({ overflowWrap: 'anywhere' });
  expect(wrap.getRowHeightMode()).toBe('auto');
  expect(createTextColumn({ autoRowHeight: true }).getRowHeightMode()).toBe(
    'fixed',
  );
  const wrapped = document.createElement('div');
  wrap.renderCell(wrapped, 'x');
  expect(wrapped.hasAttribute('title')).toBe(false);
});

it('sorts with the configured locale collation and keeps empties last', () => {
  const words = ['Zebra', 'Ärger', null, 'Apfel', ''];
  const de = createTextColumn({ collator: 'de' });
  expect(de.sort(words, (w) => w)).toEqual([
    'Apfel',
    'Ärger',
    'Zebra',
    null,
    '',
  ]);
  const sv = createTextColumn({ collator: 'sv' });
  expect(sv.sort(words, (w) => w).slice(0, 3)).toEqual([
    'Apfel',
    'Zebra',
    'Ärger',
  ]);
  expect(sv.sort(words, (w) => w, 'desc').slice(0, 3)).toEqual([
    'Ärger',
    'Zebra',
    'Apfel',
  ]);
  sv.setLocale('de');
  expect(sv.sort(words, (w) => w).slice(0, 3)).toEqual([
    'Apfel',
    'Ärger',
    'Zebra',
  ]);
});

it('validates options', () => {
  expect(() => createTextColumn({ collator: 'not a locale!' })).toThrow(
    GridConfigError,
  );
  expect(() =>
    createTextColumn({ textOverflow: 'x' as unknown as 'clip' }),
  ).toThrow(GridConfigError);
  expect(() =>
    createTextColumn({ type: 'number' as unknown as 'text' }),
  ).toThrow(GridConfigError);
});
