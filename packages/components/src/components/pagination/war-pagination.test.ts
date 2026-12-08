import { afterEach, expect, test } from 'vitest';
import { paginationRange } from './pagination-items.js';
import { WarPagination } from './war-pagination.js';

async function add(attributes: Record<string, string>) {
  const element = new WarPagination();
  for (const [name, value] of Object.entries(attributes))
    element.setAttribute(name, value);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

const buttons = (element: WarPagination) => [
  ...element.shadowRoot!.querySelectorAll('button'),
];

const shape = (...args: Parameters<typeof paginationRange>) =>
  paginationRange(...args)
    .map((item) => item.page ?? '…')
    .join(' ');

afterEach(() => document.body.replaceChildren());

test('range applies sibling, boundary and minimum gap rules', () => {
  expect(shape(15, 30, 1, 2)).toBe('1 2 … 14 15 16 … 29 30');
  expect(shape(4, 12)).toBe('1 2 3 4 5 … 12');
  expect(shape(1, 12)).toBe('1 2 3 4 5 … 12');
  expect(shape(12, 12)).toBe('1 … 8 9 10 11 12');
  expect(shape(3, 5)).toBe('1 2 3 4 5');
  expect(shape(15, 30, 1, 0)).toBe('… 14 15 16 …');
  expect(shape(1, 0)).toBe('');
  expect(paginationRange(500, 1_000_000_000)).toHaveLength(7);
});

test('defaults, aria-current and one change event per selection', async () => {
  const element = await add({ 'total-items': '95' });
  const seen: number[] = [];
  element.addEventListener('war-page-change', (event) =>
    seen.push((event as CustomEvent<{ page: number }>).detail.page),
  );
  expect(element.pageCount).toBe(10);
  buttons(element)
    .find((b) => b.textContent.trim() === '2')!
    .click();
  await element.updateComplete;
  const current = buttons(element).filter((b) =>
    b.hasAttribute('aria-current'),
  );
  expect(current.map((b) => b.textContent.trim())).toEqual(['2']);
  expect(element.next()).toBe(true);
  expect(seen).toEqual([2, 3]);
});

test('clamps and reports a corrected page', async () => {
  const element = new WarPagination();
  let detail: unknown;
  element.addEventListener('war-page-corrected', (event) => {
    detail = (event as CustomEvent).detail;
  });
  Object.assign(element, {
    totalItems: 120,
    page: 50,
    clampPolicy: 'clamp-and-emit',
  });
  document.body.append(element);
  await element.updateComplete;
  expect(element.page).toBe(12);
  expect(detail).toEqual({ requested: 50, applied: 12 });
});

test('empty data disables navigation and can hide the landmark', async () => {
  const element = await add({ 'total-items': '0' });
  expect(element.isEmpty).toBe(true);
  expect(element.next()).toBe(false);
  expect(buttons(element).every((b) => b.disabled)).toBe(true);
  element.hideWhenEmpty = true;
  await element.updateComplete;
  expect(element.shadowRoot!.querySelector('nav')).toBeNull();
});

test('names the landmark and keeps aria-disabled items focusable', async () => {
  const element = await add({
    'total-pages': '3',
    'disabled-strategy': 'aria',
    label: 'Results',
  });
  const nav = element.shadowRoot!.querySelector('nav')!;
  expect(nav.getAttribute('aria-label')).toBe('Results');
  const previous = buttons(element)[0]!;
  expect(previous.disabled).toBe(false);
  expect(previous.getAttribute('aria-disabled')).toBe('true');
  previous.click();
  expect(element.page).toBe(1);
});
