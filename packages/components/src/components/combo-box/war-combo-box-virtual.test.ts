import { afterEach, expect, it } from 'vitest';
import './war-combo-box.js';
import type { WarComboBox } from './war-combo-box.js';
import { RowLayout } from './combo-virtual.js';

afterEach(() => document.body.replaceChildren());

const products = Array.from({ length: 100_000 }, (_, i) => ({
  name: `SKU ${i}`,
  brand: `Brand ${String(Math.floor(i / 2500)).padStart(2, '0')}`,
}));

async function open(setup: (box: WarComboBox) => void): Promise<WarComboBox> {
  const box = document.createElement('war-combo-box') as WarComboBox;
  box.textField = 'name';
  box.virtualScroll = true;
  setup(box);
  document.body.append(box);
  await box.updateComplete;
  box.show();
  await box.updateComplete;
  return box;
}

it('RowLayout finds rows by offset and prefers measurements', () => {
  const layout = new RowLayout(10, () => 20);
  expect(layout.total).toBe(200);
  expect(layout.indexAt(45)).toBe(2);
  expect(layout.measure(1, 60)).toBe(true);
  expect(layout.measure(1, 60)).toBe(false);
  expect(layout.offset(2)).toBe(80);
  expect(layout.window(0, 40, 1)).toEqual({ start: 0, end: 3 });
  expect(layout.reveal(9, 0, 100)).toBe(layout.offset(10) - 100);
  layout.forget();
  expect(layout.total).toBe(200);
});

it('COMB-A04-F22 keeps 100k grouped rich rows bounded with sticky headers', async () => {
  const box = await open((b) => {
    b.options = products;
    b.groupBy = 'brand';
    b.checkboxes = true;
    b.multiple = true;
    b.stickyGroups = true;
    b.itemTemplate = (item) => (item as { name: string }).name;
  });
  expect(box.renderedRows).toBeGreaterThan(0);
  expect(box.renderedRows).toBeLessThan(40);
  expect(
    box.shadowRoot!.querySelector('[part=sticky-header]')!.textContent!.trim(),
  ).toBe('Brand 00');
  box.scrollToIndex(60_000);
  await box.updateComplete;
  expect(
    box.shadowRoot!.querySelector('[part=sticky-header]')!.textContent!.trim(),
  ).toBe('Brand 24');
  expect(box.renderedRows).toBeLessThan(40);
});

it('COMB-A11-F03 measures variable-height rows and caches them by key', async () => {
  const heights = new Map<string, number>();
  const proto = HTMLElement.prototype;
  const original = Object.getOwnPropertyDescriptor(proto, 'offsetHeight');
  Object.defineProperty(proto, 'offsetHeight', {
    configurable: true,
    get(this: HTMLElement) {
      const row = this.dataset.vrow;
      return row === undefined ? 0 : (heights.get(row) ?? 80);
    },
  });
  try {
    const measured: number[] = [];
    const box = await open((b) => {
      b.options = products.slice(0, 5000);
      b.autoItemHeight = true;
      b.estimatedItemHeight = 48;
      b.addEventListener('war-item-measured', (e) =>
        measured.push((e as CustomEvent<{ index: number }>).detail.index),
      );
    });
    await box.updateComplete;
    expect(box.measuredRows).toBeGreaterThan(0);
    expect(measured.length).toBe(box.measuredRows);
    expect(box.virtualHeight).toBeGreaterThan(5000 * 48);
    expect(box.renderedRows).toBeLessThan(40);
  } finally {
    if (original) Object.defineProperty(proto, 'offsetHeight', original);
    else delete (proto as unknown as Record<string, unknown>).offsetHeight;
  }
});

it('COMB-A11-F04 estimator predicts heights so scrollToIndex lands on the row', async () => {
  const tickets = Array.from({ length: 100_000 }, (_, i) => ({
    name: `T${i}`,
    kind: i % 2 ? 'preview' : 'compact',
  }));
  const box = await open((b) => {
    b.options = tickets;
    b.estimateItemHeight = (item) =>
      (item as { kind: string }).kind === 'preview' ? 96 : 32;
  });
  expect(box.virtualHeight).toBe(50_000 * 96 + 50_000 * 32);
  expect(box.scrollToIndex(50_000)).toBe(true);
  await box.updateComplete;
  const first = box.shadowRoot!.querySelector<HTMLElement>('[data-vrow]')!;
  expect(Number(first.dataset.vrow)).toBeLessThanOrEqual(50_000);
  expect(box.shadowRoot!.querySelector('[role=option]')).not.toBeNull();
});

it('COMB-A11-F05 virtualizes grouped options and drops empty groups when filtering', async () => {
  const box = await open((b) => {
    b.options = products;
    b.groupBy = 'brand';
    b.groupHeaderHeight = 40;
  });
  expect(box.renderedRows).toBeLessThan(40);
  expect(
    box.shadowRoot!.querySelectorAll('[part=group-label]').length,
  ).toBeGreaterThan(0);
  const input = box.shadowRoot!.querySelector('input')!;
  input.value = 'SKU 99999';
  input.dispatchEvent(new InputEvent('input'));
  await box.updateComplete;
  const labels = [...box.shadowRoot!.querySelectorAll('[part=group-label]')];
  expect(labels.map((l) => l.textContent!.trim())).toEqual(['Brand 39']);
});
