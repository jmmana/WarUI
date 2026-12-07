import { afterEach, expect, test } from 'vitest';
import { WarDataPager, type WarPageChange } from './war-data-pager.js';
import {
  pageCountOf,
  pageKeepingItem,
  PageCache,
  pageTokens,
  visibleRows,
  parseShortcuts,
  parseSizes,
  sizeOptions,
  totalOf,
} from './paging.js';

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

function record(el: WarDataPager, name: string) {
  const seen: CustomEvent[] = [];
  el.addEventListener(name, (e) => seen.push(e as CustomEvent));
  return seen;
}

const root = (el: WarDataPager) => el.shadowRoot!;
const button = (el: WarDataPager, part: string) =>
  root(el).querySelector<HTMLButtonElement>(`button[part="${part}"]`)!;

afterEach(() => {
  document.body.replaceChildren();
});

// F01
test('DATAP-A01-F01 tracks page and page size with defaults', async () => {
  const el = await make({ total: '95' });
  expect(el.state.page).toBe(1);
  expect(el.state.pageSize).toBe(10);
  expect(el.state.pageCount).toBe(10);
});

test('DATAP-A01-F01 clamps out-of-range, zero, negative and invalid pages', async () => {
  const el = await make({ total: '95' });
  el.page = 99;
  await el.updateComplete;
  expect(el.page).toBe(10);
  el.page = 0;
  await el.updateComplete;
  expect(el.page).toBe(1);
  el.page = -4;
  await el.updateComplete;
  expect(el.page).toBe(1);
  el.page = Number.NaN;
  await el.updateComplete;
  expect(el.page).toBe(1);
});

test('DATAP-A01-F01 an invalid page size falls back to the default', async () => {
  const el = await make({ total: '95' });
  el.pageSize = -5;
  expect(el.state.pageSize).toBe(10);
  el.pageSize = Number.NaN;
  expect(el.state.pageSize).toBe(10);
});

test('DATAP-A01-F01 the UI buttons change the page and fire events', async () => {
  const el = await make({ total: '95' });
  const requests = record(el, 'war-page-change');
  const done = record(el, 'war-page-changed');
  button(el, 'next').click();
  await el.updateComplete;
  expect(el.page).toBe(2);
  expect(requests).toHaveLength(1);
  expect((requests[0]!.detail as WarPageChange).reason).toBe('next');
  expect((requests[0]!.detail as WarPageChange).source).toBe('ui');
  expect(done).toHaveLength(1);
});

test('DATAP-A01-F01 a canceled change request leaves the page as it was', async () => {
  const el = await make({ total: '95' });
  el.addEventListener('war-page-change', (e) => e.preventDefault());
  button(el, 'next').click();
  await el.updateComplete;
  expect(el.page).toBe(1);
});

// F02
test('DATAP-A01-F02 computes the page count and updates it live', async () => {
  const el = await make({ total: '95', 'page-size': '10' });
  expect(el.state.pageCount).toBe(10);
  el.total = 100;
  expect(el.state.pageCount).toBe(10);
  el.total = 101;
  expect(el.state.pageCount).toBe(11);
});

test('DATAP-A01-F02 handles an empty set, one item and a huge total', async () => {
  const el = await make({ total: '0' });
  expect(el.state.pageCount).toBe(0);
  expect(root(el).querySelector('[part="status"]')!.textContent).toContain(
    'No pages',
  );
  expect(button(el, 'next').disabled).toBe(true);
  el.total = 1;
  expect(el.state.pageCount).toBe(1);
  el.total = 10_000_000_000;
  expect(el.state.pageCount).toBe(1_000_000_000);
  el.total = -3;
  expect(el.state.pageCount).toBeUndefined();
});

// F03
test('DATAP-A01-F03 an unknown total shows no page count and uses has-next', async () => {
  const el = await make({ cursor: 'c1' });
  expect(el.state.pageCount).toBeUndefined();
  expect(el.state.range).toBeUndefined();
  const status = root(el).querySelector('[part="status"]')!.textContent;
  expect(status).not.toContain('/');
  expect(button(el, 'next').disabled).toBe(true);
  el.hasNext = true;
  await el.updateComplete;
  expect(button(el, 'next').disabled).toBe(false);
});

test('DATAP-A01-F03 next carries the cursor and last/goTo are not offered', async () => {
  const el = await make({ cursor: 'c1', 'has-next': '' });
  const requests = record(el, 'war-page-change');
  expect(el.next().page).toBe(2);
  expect((requests[0]!.detail as WarPageChange).cursor).toBe('c1');
  expect(el.last().page).toBe(2);
  expect(el.goTo(9).page).toBe(2);
  expect(requests).toHaveLength(1);
});

test('DATAP-A01-F03 end of data disables next and previous follows has-previous', async () => {
  const el = await make({ 'has-next': '', 'has-previous': '' });
  expect(button(el, 'previous').disabled).toBe(false);
  el.hasNext = false;
  el.hasPrevious = false;
  await el.updateComplete;
  expect(button(el, 'next').disabled).toBe(true);
  expect(button(el, 'previous').disabled).toBe(true);
  expect(el.next().page).toBe(1);
});

// F04
test('DATAP-A01-F04 server mode shows loading until the reply arrives', async () => {
  const el = await make({ server: '', total: '100' });
  const requests = record(el, 'war-page-change');
  button(el, 'next').click();
  await el.updateComplete;
  expect(el.loading).toBe(true);
  expect(root(el).querySelector('nav')!.getAttribute('aria-busy')).toBe('true');
  const id = (requests[0]!.detail as WarPageChange).requestId;
  expect(el.complete(id, { total: 120 })).toBe(true);
  await el.updateComplete;
  expect(el.loading).toBe(false);
  expect(el.state.pageCount).toBe(12);
  expect(root(el).querySelector('nav')!.getAttribute('aria-busy')).toBe(
    'false',
  );
});

test('DATAP-A01-F04 stale replies are ignored', async () => {
  const el = await make({ server: '', total: '100' });
  const requests = record(el, 'war-page-change');
  el.next();
  el.next();
  const [first, second] = requests.map(
    (r) => (r.detail as WarPageChange).requestId,
  );
  expect(el.complete(first!)).toBe(false);
  expect(el.loading).toBe(true);
  expect(el.complete(second!)).toBe(true);
  expect(el.loading).toBe(false);
});

test('DATAP-A01-F04 a failed request returns to the last confirmed page', async () => {
  const el = await make({ server: '', total: '100' });
  const requests = record(el, 'war-page-change');
  const corrections = record(el, 'war-page-correct');
  el.next();
  expect(el.page).toBe(2);
  expect(el.fail((requests[0]!.detail as WarPageChange).requestId)).toBe(true);
  expect(el.page).toBe(1);
  expect(el.loading).toBe(false);
  expect(corrections[0]!.detail).toEqual({ from: 2, to: 1, reason: 'failed' });
  expect(el.fail(999)).toBe(false);
});

// F05
test('DATAP-A01-F05 slices local items', async () => {
  const items = Array.from({ length: 25 }, (_, i) => i);
  const el = await make({ 'page-size': '10' }, { items });
  expect(el.pageItems).toEqual(items.slice(0, 10));
  el.next();
  el.next();
  expect(el.pageItems).toEqual(items.slice(20));
  expect(el.state.total).toBe(25);
});

test('DATAP-A01-F05 re-pages when the data shrinks, handles empty and duplicates', async () => {
  const el = await make(
    { 'page-size': '10', page: '3' },
    { items: Array.from({ length: 25 }, (_, i) => i) },
  );
  el.items = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
  await el.updateComplete;
  expect(el.page).toBe(2);
  expect(el.pageItems).toEqual([1]);
  el.items = [];
  await el.updateComplete;
  expect(el.pageItems).toEqual([]);
  expect(el.state.pageCount).toBe(0);
  expect(el.page).toBe(1);
});

// F06
test('DATAP-A01-F06 offers the page sizes with All last and the current size selected', async () => {
  const el = await make({ total: '240', 'page-sizes': '50,10,all,25,10,x,-3' });
  const select = root(el).querySelector('select')!;
  expect([...select.options].map((o) => o.value)).toEqual([
    '10',
    '25',
    '50',
    '0',
  ]);
  expect(select.value).toBe('10');
  expect(select.options[3]!.textContent.trim()).toBe('All');
});

test('DATAP-A01-F06 the current size is added when missing and All shows everything', async () => {
  const el = await make({
    total: '240',
    'page-size': '15',
    'page-sizes': '10,25',
  });
  const select = root(el).querySelector('select')!;
  expect([...select.options].map((o) => o.value)).toEqual(['10', '15', '25']);
  select.value = '25';
  select.dispatchEvent(new Event('change'));
  expect(el.pageSize).toBe(25);
  el.setPageSize(0);
  expect(el.state.pageCount).toBe(1);
  expect(el.state.range).toEqual({ first: 1, last: 240, count: 240 });
});

test('DATAP-A01-F06 All with a huge total stays a single page', async () => {
  const el = await make({ total: '5000000', 'page-size': '0' });
  expect(el.state.pageCount).toBe(1);
  expect(el.state.hasNext).toBe(false);
});

test('DATAP-A01-F06 invalid size input is ignored', async () => {
  const el = await make({ total: '100' });
  expect(el.setPageSize(-1).pageSize).toBe(10);
  expect(el.setPageSize(Number.NaN).pageSize).toBe(10);
});

// F07
test('DATAP-A01-F07 keeps the first visible item in view on a size change', async () => {
  const el = await make({ total: '200', page: '3', 'page-size': '10' });
  expect(el.setPageSize(25).page).toBe(1);
  el.goTo(5);
  expect(el.state.range!.first).toBe(101);
  expect(el.setPageSize(50).page).toBe(3);
  expect(el.setPageSize(0).page).toBe(1);
});

test('DATAP-A01-F07 start rule always returns to the first page and the last partial page is kept valid', async () => {
  const el = await make({ total: '95', page: '10', 'keep-position': 'start' });
  expect(el.setPageSize(25).page).toBe(1);
  const keep = await make({ total: '95', page: '10' });
  expect(keep.setPageSize(25).page).toBe(4);
  expect(pageKeepingItem(90, 25)).toBe(3);
  expect(pageKeepingItem(5, 0)).toBe(0);
});

// F08
test('DATAP-A01-F08 controlled mode requests changes without applying them', async () => {
  const el = await make({ controlled: '', total: '100' });
  const requests = record(el, 'war-page-change');
  const done = record(el, 'war-page-changed');
  button(el, 'next').click();
  await el.updateComplete;
  expect(requests).toHaveLength(1);
  expect(el.page).toBe(1);
  expect(done).toHaveLength(0);
  el.page = (requests[0]!.detail as WarPageChange).page;
  await el.updateComplete;
  expect(root(el).querySelector('[aria-current="page"]')!.textContent).toBe(
    '2',
  );
  expect(requests).toHaveLength(1);
});

test('DATAP-A01-F08 rapid requests in controlled mode do not loop and follow the host', async () => {
  const el = await make({ controlled: '', total: '100' });
  const requests = record(el, 'war-page-change');
  el.next();
  el.next();
  expect(requests.map((r) => (r.detail as WarPageChange).page)).toEqual([2, 2]);
  expect(el.page).toBe(1);
  el.page = 99;
  await el.updateComplete;
  expect(el.page).toBe(99);
  expect(el.state.page).toBe(10);
});

test('DATAP-A01-F08 the size select snaps back when a change is refused', async () => {
  const el = await make({ total: '100' });
  el.addEventListener('war-page-change', (e) => e.preventDefault());
  const select = root(el).querySelector('select')!;
  select.value = '25';
  select.dispatchEvent(new Event('change'));
  expect(select.value).toBe('10');
  expect(el.pageSize).toBe(10);
});

// F09
test('DATAP-A01-F09 returns to the first page when the reset key changes', async () => {
  const el = await make({ total: '100', page: '4', 'reset-key': 'all' });
  el.resetKey = 'open';
  await el.updateComplete;
  expect(el.page).toBe(1);
});

test('DATAP-A01-F09 the same key, reset-on never and the first assignment keep the page', async () => {
  const el = await make({ total: '100', page: '4', 'reset-key': 'all' });
  el.resetKey = 'all';
  await el.updateComplete;
  expect(el.page).toBe(4);
  const never = await make({
    total: '100',
    page: '4',
    'reset-on': 'never',
    'reset-key': 'a',
  });
  never.resetKey = 'b';
  await never.updateComplete;
  expect(never.page).toBe(4);
  const fresh = await make({ total: '100', page: '4' });
  fresh.resetKey = 'first';
  await fresh.updateComplete;
  expect(fresh.page).toBe(4);
});

test('DATAP-A01-F09 the reset is a cancelable request and works with empty results', async () => {
  const el = await make({
    controlled: '',
    total: '100',
    page: '4',
    'reset-key': 'a',
  });
  const requests = record(el, 'war-page-change');
  el.resetKey = 'b';
  await el.updateComplete;
  expect((requests[0]!.detail as WarPageChange).reason).toBe('reset');
  expect((requests[0]!.detail as WarPageChange).source).toBe('data');
  expect(el.page).toBe(4);
  const empty = await make({ total: '0', 'reset-key': 'a' });
  empty.resetKey = 'b';
  await empty.updateComplete;
  expect(empty.page).toBe(1);
});

// F10
test('DATAP-A01-F10 moves to the last valid page when data shrinks and reports it', async () => {
  const el = await make({ total: '100', page: '10' });
  const corrections = record(el, 'war-page-correct');
  el.total = 35;
  await el.updateComplete;
  expect(el.page).toBe(4);
  expect(corrections).toHaveLength(1);
  expect(corrections[0]!.detail).toEqual({ from: 10, to: 4, reason: 'range' });
});

test('DATAP-A01-F10 reports invalid input once and handles an empty set', async () => {
  const el = await make({ total: '100', page: '3' });
  const corrections = record(el, 'war-page-correct');
  el.page = 0;
  await el.updateComplete;
  expect(corrections[0]!.detail).toEqual({ from: 0, to: 1, reason: 'invalid' });
  el.total = 0;
  el.page = 5;
  await el.updateComplete;
  expect(el.page).toBe(1);
});

test('DATAP-A01-F10 clamp="false" keeps the page and disables next', async () => {
  const el = await make({ total: '100', page: '15', clamp: 'false' });
  const corrections = record(el, 'war-page-correct');
  el.total = 20;
  await el.updateComplete;
  expect(el.page).toBe(15);
  expect(corrections).toHaveLength(0);
  expect(button(el, 'next').disabled).toBe(true);
});

// F11
test('DATAP-A01-F11 exposes first and last item indexes in the chosen base', async () => {
  const one = await make({ total: '95', page: '10' });
  expect(one.state.range).toEqual({ first: 91, last: 95, count: 5 });
  const zero = await make({ total: '95', page: '9', 'page-base': '0' });
  expect(zero.state.page).toBe(9);
  expect(zero.state.range).toEqual({ first: 90, last: 94, count: 5 });
  expect(zero.state.pageBase).toBe(0);
});

test('DATAP-A01-F11 handles empty sets, negative pages and page 0 in base 0', async () => {
  const empty = await make({ total: '0', 'page-base': '0' });
  expect(empty.state.range).toEqual({ first: 0, last: -1, count: 0 });
  const el = await make({ total: '95', 'page-base': '0', page: '-2' });
  expect(el.state.page).toBe(0);
  expect(el.state.range!.first).toBe(0);
  expect(el.goTo(0).page).toBe(0);
  expect((await make({ total: '95', 'page-base': '7' })).state.pageBase).toBe(
    1,
  );
});

// F12
test('DATAP-A01-F12 methods return the new state', async () => {
  const el = await make({ total: '95' });
  expect(el.next().page).toBe(2);
  expect(el.last().page).toBe(10);
  expect(el.previous().page).toBe(9);
  expect(el.first().page).toBe(1);
  expect(el.goTo(5).page).toBe(5);
  expect(el.goTo(5).range).toEqual({ first: 41, last: 50, count: 10 });
});

test('DATAP-A01-F12 methods are safe before mount, after removal and with invalid input', async () => {
  const early = new WarDataPager();
  early.total = 50;
  expect(early.next().page).toBe(2);
  expect(early.goTo(Number.NaN).page).toBe(2);
  expect(early.goTo(99).page).toBe(5);
  const el = await make({ total: '50' });
  el.remove();
  expect(() => el.next()).not.toThrow();
  expect(el.page).toBe(2);
});

test('DATAP-A01-F12 rapid calls build on each other and stop at the edges', async () => {
  const el = await make({ total: '30' });
  el.next();
  el.next();
  el.next();
  el.next();
  expect(el.page).toBe(3);
  el.previous();
  el.previous();
  el.previous();
  expect(el.page).toBe(1);
});

// Accessibility
test('DATAP-A01 a11y: navigation landmark with an accessible label', async () => {
  const el = await make({ total: '50' });
  const nav = root(el).querySelector('nav')!;
  expect(nav.getAttribute('aria-label')).toBe('Pagination');
  el.label = 'Orders pages';
  await el.updateComplete;
  expect(nav.getAttribute('aria-label')).toBe('Orders pages');
});

test('DATAP-A01 a11y: aria-current marks the current page and buttons have names', async () => {
  const el = await make({ total: '50', page: '3' });
  const current = root(el).querySelector('[aria-current="page"]')!;
  expect(current.textContent).toBe('3');
  expect(button(el, 'previous').getAttribute('aria-label')).toBe(
    'Previous page',
  );
  expect(button(el, 'next').getAttribute('aria-label')).toBe('Next page');
  expect(button(el, 'previous').type).toBe('button');
});

test('DATAP-A01 a11y: page changes are announced politely and keep focus', async () => {
  const el = await make({ total: '50' });
  const live = root(el).querySelector('[role="status"]')!;
  expect(live.getAttribute('aria-live')).toBe('polite');
  expect(live.textContent.trim()).toBe('');
  el.next();
  await el.updateComplete;
  expect(live.textContent.trim()).toBe('Page 2 of 5');
  button(el, 'next').focus();
  el.next();
  await el.updateComplete;
  expect(root(el).activeElement).toBe(button(el, 'next'));
});

test('DATAP-A01 a11y: loading is announced and the cursor mode announcement has no count', async () => {
  const el = await make({ server: '', total: '50' });
  const live = root(el).querySelector('[role="status"]')!;
  el.next();
  await el.updateComplete;
  expect(live.textContent.trim()).toBe('Loading');
  const cursor = await make({ 'has-next': '' });
  cursor.next();
  await cursor.updateComplete;
  expect(
    root(cursor).querySelector('[role="status"]')!.textContent.trim(),
  ).toBe('Page 2');
});

test('DATAP-A01 a11y: disabled edge buttons are natively disabled', async () => {
  const el = await make({ total: '50' });
  expect(button(el, 'previous').disabled).toBe(true);
  el.last();
  await el.updateComplete;
  expect(button(el, 'next').disabled).toBe(true);
});

// helpers
test('DATAP-A01 helpers: totals, counts and size lists', () => {
  expect(totalOf(undefined)).toBeUndefined();
  expect(totalOf('')).toBeUndefined();
  expect(totalOf('12.7')).toBe(12);
  expect(pageCountOf(undefined, 10)).toBeUndefined();
  expect(pageCountOf(1, 10)).toBe(1);
  expect(parseSizes(' 5 , all, 5, nope ')).toEqual([5, 0]);
  expect(sizeOptions([], 7)).toEqual([7, 10, 25, 50, 0]);
});

// A02
const parts = (el: WarDataPager, part: string) => [
  ...root(el).querySelectorAll<HTMLButtonElement>(`button[part~="${part}"]`),
];

test('DATAP-A02-F01 edge buttons are disabled at the ends and navigate', async () => {
  const el = await make({ total: '95', 'show-edges': '' });
  expect(button(el, 'first').disabled).toBe(true);
  button(el, 'last').click();
  expect(el.state.page).toBe(10);
  expect(button(el, 'last').disabled).toBe(false);
  await el.updateComplete;
  expect(button(el, 'last').disabled).toBe(true);
  button(el, 'first').click();
  expect(el.state.page).toBe(1);
});

test('DATAP-A02-F02 numbered buttons mark the current page', async () => {
  const el = await make({ total: '50', numbered: '' });
  expect(parts(el, 'page').length).toBe(5);
  expect(parts(el, 'current')[0]!.textContent.trim()).toBe('1');
  parts(el, 'page')[2]!.click();
  expect(el.state.page).toBe(3);
});

test('DATAP-A02-F02 pageTokens handles tiny and zero counts', () => {
  expect(pageTokens(0, 0, 1, 1)).toEqual([]);
  expect(pageTokens(0, 1, 1, 1)).toEqual([0]);
  expect(pageTokens(1, 3, 1, 1)).toEqual([0, 1, 2]);
});

test('DATAP-A02-F03 ellipsis hides distant pages and jumps a block', async () => {
  expect(pageTokens(10, 30, 1, 1)).toEqual([
    0,
    'start-gap',
    9,
    10,
    11,
    'end-gap',
    29,
  ]);
  expect(pageTokens(0, 30, 1, 1)).toEqual([0, 1, 2, 3, 4, 'end-gap', 29]);
  const el = await make({ total: '300', page: '15', numbered: '' });
  parts(el, 'gap')[1]!.click();
  expect(el.state.page).toBe(18);
  const none = await make({
    total: '300',
    numbered: '',
    'boundary-count': '0',
  });
  expect(parts(none, 'page').length).toBeGreaterThan(0);
});

test('DATAP-A02-F04 jumper confirms with Enter and rejects invalid input', async () => {
  const el = await make({ total: '95', jumper: '' });
  const input = root(el).querySelector<HTMLInputElement>('input')!;
  input.value = '7';
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
  expect(el.state.page).toBe(7);
  input.value = '99';
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
  await el.updateComplete;
  expect(el.state.page).toBe(7);
  expect(input.getAttribute('aria-invalid')).toBe('true');
});

test('DATAP-A02-F05 select variant goes to the chosen page and filters long lists', async () => {
  const el = await make({ total: '95', variant: 'select' });
  const select = root(el).querySelector<HTMLSelectElement>(
    'select[part="page-select"]',
  )!;
  select.value = '4';
  select.dispatchEvent(new Event('change'));
  expect(el.state.page).toBe(4);
  const long = await make({ total: '1000', variant: 'select' });
  expect(root(long).querySelector('input[part="filter"]')).not.toBeNull();
});

test('DATAP-A02-F06 compact shows only the current page text', async () => {
  const el = await make({ total: '95', numbered: '', compact: '' });
  expect(parts(el, 'page').length).toBe(0);
  expect(root(el).querySelector('[part="status"]')).not.toBeNull();
});

test('DATAP-A02-F07 simple variant pages by cursor without totals', async () => {
  const el = await make({ variant: 'simple', 'has-next': '' });
  expect(button(el, 'next').disabled).toBe(false);
  button(el, 'next').click();
  expect(el.state.page).toBe(2);
});

test('DATAP-A02-F08 load more advances once while loading', async () => {
  const el = await make({ total: '25', variant: 'loadMore', server: '' });
  const more = () => button(el, 'load-more');
  expect(more().textContent).toContain('25 remaining'.replace('25', '15'));
  more().click();
  await el.updateComplete;
  expect(el.state.page).toBe(2);
  more().click();
  expect(el.state.page).toBe(2);
  expect(more().disabled).toBe(true);
});

test('DATAP-A02-F09 infinite variant renders a sentinel and a manual button', async () => {
  const el = await make({ total: '30', variant: 'infinite' });
  expect(root(el).querySelector('.sentinel')).not.toBeNull();
  button(el, 'load-more').click();
  expect(el.state.page).toBe(2);
});

test('DATAP-A02-F10 appearance is exposed as data', async () => {
  const el = await make({ total: '95', appearance: 'segmented' });
  expect(root(el).querySelector('nav')!.dataset.appearance).toBe('segmented');
});

test('DATAP-A02-F11 layout orders summary, nav and size', async () => {
  const el = await make({ total: '95', layout: 'summary nav size' });
  const order = [...root(el).querySelector('nav')!.children].map(
    (c) => c.getAttribute('part') ?? c.tagName,
  );
  expect(order.slice(0, 3)).toEqual(['summary', 'nav', 'size']);
  expect(root(el).querySelector('[part="summary"]')!.textContent).toBe(
    '1-10 of 95',
  );
});

test('DATAP-A02-F12 shortcuts page the data and ignore typing fields', async () => {
  expect(parseShortcuts('ctrl+End:last,bad:nothing')).toHaveLength(1);
  const el = await make({ total: '95', shortcuts: '' });
  window.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'ArrowRight', altKey: true }),
  );
  expect(el.state.page).toBe(2);
  const input = document.createElement('input');
  document.body.append(input);
  input.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      altKey: true,
      bubbles: true,
      composed: true,
    }),
  );
  expect(el.state.page).toBe(2);
});

// A03
const part = (el: WarDataPager, name: string) =>
  root(el).querySelector<HTMLElement>(`[part="${name}"]`);

test('DATAP-A03-F01 summary formats the range with the locale', async () => {
  const el = await make({ total: '12345', summary: '', page: '2' });
  expect(part(el, 'summary')!.textContent).toBe('11-20 of 12,345');
});

test('DATAP-A03-F02 total label shows units and a hint when unknown', async () => {
  const el = await make({ total: '243', 'total-label': 'rows' });
  expect(part(el, 'total')!.textContent).toBe('243 rows');
  const unknown = await make({ 'total-label': 'rows' });
  expect(part(unknown, 'total')!.textContent).toContain('unknown');
});

test('DATAP-A03-F03 page label in text and compact forms', async () => {
  const el = await make({ total: '250', page: '3', 'page-label': 'text' });
  expect(part(el, 'page-label')!.textContent).toBe('Page 3 of 25');
  el.pageLabel = 'compact';
  await el.updateComplete;
  expect(part(el, 'page-label')!.textContent).toBe('3 / 25');
});

test('DATAP-A03-F04 loading shows a spinner and can disable controls', async () => {
  const el = await make({
    total: '95',
    'busy-indicator': '',
    'loading-disables': '',
  });
  expect(part(el, 'spinner')!.hasAttribute('data-idle')).toBe(true);
  el.loading = true;
  await el.updateComplete;
  expect(part(el, 'spinner')!.hasAttribute('data-idle')).toBe(false);
  expect(button(el, 'next').disabled).toBe(true);
});

test('DATAP-A03-F05 failure shows an error, keeps the last page and retries', async () => {
  const el = await make({ total: '95', server: '' });
  const errors = record(el, 'war-page-error');
  const changed = record(el, 'war-page-changed');
  button(el, 'next').click();
  expect(el.fail((changed[0]!.detail as WarPageChange).requestId, 'boom')).toBe(
    true,
  );
  await el.updateComplete;
  expect(errors).toHaveLength(1);
  expect(el.state.page).toBe(1);
  expect(part(el, 'error')!.textContent).toContain('boom');
  root(el).querySelector<HTMLButtonElement>('button[part="retry"]')!.click();
  expect(el.state.page).toBe(2);
  expect(el.error).toBeUndefined();
});

test('DATAP-A03-F06 empty content hides the controls and slots content', async () => {
  const el = await make({ total: '0', 'empty-content': '' });
  expect(root(el).querySelector('slot[name="empty"]')).not.toBeNull();
  expect(button(el, 'next')).toBeNull();
});

test('DATAP-A03-F07 progress bar jumps to a page', async () => {
  const el = await make({ total: '300', progress: '' });
  const bar = part(el, 'progress') as HTMLInputElement;
  bar.value = '12';
  bar.dispatchEvent(new Event('change'));
  expect(el.state.page).toBe(12);
});

test('DATAP-A03-F08 announce template is used once per change', async () => {
  const el = await make({
    total: '243',
    announce: 'Showing {first} to {last} of {total}',
  });
  el.page = 2;
  await el.updateComplete;
  await el.updateComplete;
  const live = root(el).querySelector('.live')!;
  expect(live.textContent).toBe('Showing 11 to 20 of 243');
});

test('DATAP-A03-F09 selected count shows with a clear action', async () => {
  const el = await make({ total: '243', 'selected-count': '12' });
  const cleared = record(el, 'war-selection-clear');
  expect(part(el, 'selected')!.textContent).toContain('12 selected');
  root(el)
    .querySelector<HTMLButtonElement>('button[part="clear-selection"]')!
    .click();
  expect(cleared).toHaveLength(1);
  el.selectedCount = 0;
  await el.updateComplete;
  expect(part(el, 'selected')).toBeNull();
});

test('DATAP-A03-F10 updated time shows with a refresh event', async () => {
  const el = await make({ total: '10', 'updated-at': '2026-12-01T10:00:00Z' });
  const refresh = record(el, 'war-page-refresh');
  expect(part(el, 'updated')!.textContent).toContain('Updated');
  root(el).querySelector<HTMLButtonElement>('button[part="refresh"]')!.click();
  expect(refresh).toHaveLength(1);
  const bad = await make({ total: '10', 'updated-at': 'nonsense' });
  expect(part(bad, 'updated')).toBeNull();
});

test('DATAP-A03-F11 warns when the page size exceeds the recommended maximum', async () => {
  const el = await make({
    total: '5000',
    'page-size': '100',
    'max-recommended': '50',
  });
  expect(part(el, 'hint')).not.toBeNull();
  el.maxRecommended = 200;
  await el.updateComplete;
  expect(part(el, 'hint')).toBeNull();
});

test('DATAP-A03-F12 filtered count shows against the full total and drives paging', async () => {
  const el = await make({ total: '243', 'filtered-total': '42' });
  expect(part(el, 'filtered')!.textContent).toBe('42 of 243 results');
  expect(el.state.pageCount).toBe(5);
  el.filteredTotal = 7;
  await el.updateComplete;
  expect(part(el, 'filtered')!.textContent).toBe('7 of 243 results');
});

// A04
const items = Array.from({ length: 25 }, (_, i) => `Item ${i + 1}`);

test('DATAP-A04-F01 for fills a list by id and ignores a missing id', async () => {
  const list = document.createElement('ul');
  list.id = 'rows';
  document.body.append(list);
  const el = await make({ for: 'rows' }, { items });
  expect(list.children).toHaveLength(10);
  button(el, 'next').click();
  await el.updateComplete;
  expect(list.firstElementChild!.textContent).toBe('Item 11');
  const lost = await make({ for: 'nothing' }, { items });
  expect(lost.state.page).toBe(1);
});

test('DATAP-A04-F02 sync-url restores valid values, ignores invalid and writes changes', async () => {
  window.history.replaceState(null, '', '/?page=3&size=25');
  const el = await make({ total: '500', 'sync-url': '' });
  expect(el.state.page).toBe(3);
  expect(el.state.pageSize).toBe(25);
  window.history.replaceState(null, '', '/?page=abc&size=-4');
  const bad = await make({ total: '500', 'sync-url': '' });
  expect(bad.state.page).toBe(1);
  button(bad, 'next').click();
  expect(window.location.search).toContain('page=2');
  window.history.replaceState(null, '', '/');
});

test('DATAP-A04-F03 pagers in a group share page and size', async () => {
  const top = await make({ total: '95', group: 'g' });
  const bottom = await make({ total: '95', group: 'g' });
  button(top, 'next').click();
  await bottom.updateComplete;
  expect(bottom.state.page).toBe(2);
  top.setPageSize(25);
  expect(bottom.state.pageSize).toBe(25);
  const late = await make({ total: '95', group: 'g' });
  expect(late.state.page).toBe(top.state.page);
});

test('DATAP-A04-F04 sort and filter keys reset by rule, in event order', async () => {
  const el = await make({ total: '95', page: '4', 'reset-on': 'sort' });
  const order: string[] = [];
  for (const n of ['war-page-change', 'war-page-changed'])
    el.addEventListener(n, () => order.push(n));
  el.filterKey = 'a';
  await el.updateComplete;
  el.filterKey = 'b';
  await el.updateComplete;
  expect(el.state.page).toBe(4);
  el.sortKey = 'x';
  await el.updateComplete;
  el.sortKey = 'y';
  await el.updateComplete;
  expect(el.state.page).toBe(1);
  expect(order).toEqual(['war-page-change', 'war-page-changed']);
});

test('DATAP-A04-F05 cache limits entries, expires and clears', async () => {
  const el = await make({ total: '95', cache: '2' });
  el.cachePut(1, 'a');
  el.cachePut(2, 'b');
  el.cachePut(3, 'c');
  expect(el.cacheGet(1)).toBeUndefined();
  expect(el.cacheGet(3)).toBe('c');
  el.clearCache();
  expect(el.cacheGet(3)).toBeUndefined();
  const clock = { t: 0 };
  const cache = new PageCache<string>(2, 100, () => clock.t);
  cache.set('p', 'v');
  clock.t = 200;
  expect(cache.get('p')).toBeUndefined();
  expect(new PageCache<string>(0).size).toBe(0);
});

test('DATAP-A04-F06 prefetch asks for the next page and cancels on filter change', async () => {
  const el = await make({ total: '95', prefetch: '' });
  const asked = record(el, 'war-page-prefetch');
  const cancelled = record(el, 'war-page-prefetch-cancel');
  el.requestUpdate();
  await el.updateComplete;
  await new Promise((r) => setTimeout(r, 5));
  expect(asked).toHaveLength(1);
  expect(asked[0]!.detail).toMatchObject({ page: 2 });
  el.filterKey = 'one';
  await el.updateComplete;
  el.filterKey = 'two';
  await el.updateComplete;
  expect(cancelled.length).toBeGreaterThan(0);
});

test('DATAP-A04-F07 virtual reports rows and computes visible rows', async () => {
  const el = await make({ total: '5000', virtual: '', 'page-size': '500' });
  const rows = record(el, 'war-page-rows');
  button(el, 'next').click();
  expect(rows[0]!.detail).toMatchObject({ rows: 500 });
  expect(el.visibleRows(0, 24, 96)).toEqual({ start: 0, end: 6 });
  expect(visibleRows(0, 0, 24, 96)).toEqual({ start: 0, end: 0 });
  expect(visibleRows(100, 24000, 24, 96).end).toBe(100);
});

test('DATAP-A04-F08 export buttons only fire an event', async () => {
  const el = await make({ total: '95', export: '' });
  const asked = record(el, 'war-export');
  button(el, 'export-page').click();
  button(el, 'export-all').click();
  expect(asked.map((e) => (e.detail as { scope: string }).scope)).toEqual([
    'page',
    'all',
  ]);
  const only = await make({ total: '95', export: 'page' });
  expect(button(only, 'export-all')).toBeNull();
});

test('DATAP-A04-F09 persist-key remembers the size and survives broken storage', async () => {
  localStorage.setItem('war-data-pager:k', '50');
  const el = await make({ total: '500', 'persist-key': 'k' });
  expect(el.state.pageSize).toBe(50);
  el.setPageSize(25);
  expect(localStorage.getItem('war-data-pager:k')).toBe('25');
  localStorage.setItem('war-data-pager:j', 'junk');
  const junk = await make({ total: '500', 'persist-key': 'j' });
  expect(junk.state.pageSize).toBe(10);
  localStorage.clear();
});

test('DATAP-A04-F10 config applies known keys and reports unknown ones', async () => {
  const el = await make({ total: '95' });
  const bad = record(el, 'war-config-error');
  el.config = { pageSizes: [5, 20], layout: 'summary nav', theme: 'x' };
  await el.updateComplete;
  expect(el.pageSizes).toEqual([5, 20]);
  expect(bad[0]!.detail).toEqual({ keys: ['theme'] });
});

test('DATAP-A04-F11 change events carry range and cause, in order', async () => {
  const el = await make({ total: '95' });
  const order: string[] = [];
  const details: Record<string, unknown>[] = [];
  for (const n of [
    'war-page-change',
    'war-page-changed',
    'war-pagechange',
    'war-sizechange',
  ])
    el.addEventListener(n, (e) => {
      order.push(n);
      details.push((e as CustomEvent).detail as Record<string, unknown>);
    });
  el.setPageSize(25);
  el.next();
  expect(order).toEqual([
    'war-page-change',
    'war-page-changed',
    'war-sizechange',
    'war-page-change',
    'war-page-changed',
    'war-pagechange',
  ]);
  expect(details[5]).toMatchObject({
    page: 2,
    reason: 'next',
    range: { first: 26 },
  });
});

test('DATAP-A04-F12 interaction events are plain data', async () => {
  const el = await make({ total: '95' });
  const seen = record(el, 'war-interaction');
  button(el, 'next').click();
  expect(seen).toHaveLength(1);
  expect(seen[0]!.detail).toEqual({
    kind: 'click',
    control: 'next',
    page: 2,
    pageSize: 10,
  });
});
