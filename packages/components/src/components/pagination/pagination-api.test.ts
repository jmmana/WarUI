import { afterEach, expect, test } from 'vitest';
import { createPaginationController } from './pagination-controller.js';
import {
  bigRange,
  bigPageItems,
  precisionWarning,
} from './pagination-bigint.js';
import { WarPagination } from './war-pagination.js';

async function add(attributes: Record<string, string>) {
  const element = new WarPagination();
  for (const [name, value] of Object.entries(attributes))
    element.setAttribute(name, value);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

afterEach(() => document.body.replaceChildren());

test('indexBase converts between pages and external values', async () => {
  const element = await add({ 'total-items': '50', 'index-base': '0' });
  const seen: number[] = [];
  element.addEventListener('war-page-change', (event) =>
    seen.push((event as CustomEvent<{ index: number }>).detail.index),
  );
  expect(element.pageIndex).toBe(0);
  element.goToIndex(4);
  expect(element.page).toBe(5);
  expect(seen).toEqual([4]);
});

test('defaultPage seeds once and ignores later changes', async () => {
  const element = await add({
    'total-items': '200',
    'default-page': '3',
    'default-page-size': '25',
  });
  expect(element.page).toBe(3);
  expect(element.pageSize).toBe(25);
  element.defaultPage = 6;
  await element.updateComplete;
  expect(element.page).toBe(3);
});

test('resetKey returns to the first page with reason reset', async () => {
  const element = await add({ 'total-items': '300', page: '8' });
  const reasons: unknown[] = [];
  element.addEventListener('war-page-change', (event) =>
    reasons.push((event as CustomEvent<{ reason: unknown }>).detail.reason),
  );
  element.resetKey = 'a';
  await element.updateComplete;
  expect(element.page).toBe(1);
  expect(reasons).toEqual(['reset']);
});

test('minPageSize and maxPageSize normalise the size', async () => {
  const element = await add({
    'total-items': '500',
    'min-page-size': '5',
    'max-page-size': '100',
  });
  element.pageSize = 0;
  expect(element.getState().pageSize).toBe(10);
  element.pageSize = 2;
  expect(element.getState().pageSize).toBe(5);
  element.pageSize = 400;
  expect(element.getState().pageSize).toBe(100);
  expect(element.configWarningList.length).toBe(1);
});

test('cursor history is bounded and can be reset', async () => {
  const element = await add({ 'max-cursor-history': '2' });
  element.hasMore = true;
  element.dataSource = ({ page }) =>
    Promise.resolve({ items: [], nextCursor: `t${page + 1}`, hasMore: true });
  await element.updateComplete;
  for (let n = 0; n < 4; n++) {
    element.next();
    await new Promise((done) => setTimeout(done, 0));
    await element.updateComplete;
  }
  expect(element.cursorHistory.length).toBeLessThanOrEqual(2);
  element.resetCursorHistory();
  expect(element.cursorHistory).toEqual([]);
});

test('a shared controller keeps pagers in sync', async () => {
  const controller = createPaginationController({ totalItems: 250 });
  const a = await add({});
  const b = await add({});
  a.controller = controller;
  b.controller = controller;
  await a.updateComplete;
  a.goTo(4);
  expect(controller.getState().page).toBe(4);
  expect(b.page).toBe(4);
  controller.setPage(2);
  expect(a.page).toBe(2);
});

test('bigint mode is exact beyond 2^53', () => {
  const range = bigRange(1n, 50n, 100000000000000000000n);
  expect(range.pageCount).toBe(2000000000000000000n);
  const last = bigRange(range.pageCount, 50n, 100000000000000000000n);
  expect(last.to).toBe(100000000000000000000n);
  expect(bigPageItems(last.page, last.pageCount).at(-1)).toBe(range.pageCount);
  expect(precisionWarning('9007199254740993')).toContain('2^53');
});
