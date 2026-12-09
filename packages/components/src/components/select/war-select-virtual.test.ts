import { afterEach, describe, expect, it } from 'vitest';
import { $, create, press, settle } from './select-test-kit.js';
import { reveal, windowOf } from './select-virtual.js';
import type { WarSelect } from './war-select.js';

afterEach(() => document.body.replaceChildren());

const rows = Array.from({ length: 1000 }, (_, i) => `Row ${i + 1}`);
const rendered = (el: WarSelect) => [
  ...el.shadowRoot!.querySelectorAll<HTMLElement>('[role=option]'),
];
async function open(props: Record<string, unknown> = {}) {
  const el = await create({ options: rows, virtual: true, ...props });
  el.show();
  await settle(el);
  return el;
}

describe('WarSelect virtualisation', () => {
  it('SELE-A14-F01 renders a window of a long list', async () => {
    const el = await open();
    expect(rendered(el).length).toBeLessThan(20);
    $(el, 'listbox').scrollTop = 3200;
    $(el, 'listbox').dispatchEvent(new Event('scroll'));
    await settle(el);
    expect(rendered(el).map((n) => n.textContent.trim())).toContain('Row 101');
  });
  it('SELE-A14-F02 turns on above a threshold', async () => {
    const el = await open({ virtual: false, virtualThreshold: 100 });
    expect(el.hasAttribute('virtual-active')).toBe(true);
    el.options = rows.slice(0, 50);
    await settle(el);
    expect(rendered(el)).toHaveLength(50);
  });
  it('SELE-A14-F03 gives every row the same height', async () => {
    const el = await open({ rowHeight: 40 });
    expect(rendered(el)[0]!.style.blockSize).toBe('40px');
  });
  it('SELE-A14-F05 renders extra rows as overscan', async () => {
    const small = rendered(await open({ overscan: 0 })).length;
    expect(rendered(await open({ overscan: 10 }))).toHaveLength(small + 10);
    expect(windowOf(100, 320, 320, 32, 2)).toEqual({ start: 8, end: 22 });
    expect(reveal(20, 0, 320, 32)).toBe(352);
  });
  it('SELE-A14-F07 reaches unrendered rows with End', async () => {
    const el = await open();
    await press(el, 'End');
    await settle(el);
    const active = el.shadowRoot!.querySelector('[data-active]')!;
    expect(active.textContent.trim()).toBe('Row 1000');
  });
  it('SELE-A14-F08 scrolls to the selection and on request', async () => {
    const el = await open({ value: 'Row 500' });
    await settle(el);
    expect($(el, 'listbox').scrollTop).toBeGreaterThan(15000);
    el.scrollToValue('Row 3');
    await settle(el);
    expect($(el, 'listbox').scrollTop).toBe(64);
  });
  it('SELE-A14-F09 types ahead over all rows', async () => {
    const el = await open();
    await press(el, 'r', 'o', 'w', ' ', '7', '7', '7');
    await settle(el);
    expect(
      el.shadowRoot!.querySelector('[data-active]')!.textContent.trim(),
    ).toBe('Row 777');
  });
  it('SELE-A14-F21 states position and set size', async () => {
    const el = await open();
    expect(rendered(el)[1]!.getAttribute('aria-posinset')).toBe('2');
    expect(rendered(el)[1]!.getAttribute('aria-setsize')).toBe('1000');
  });

  it('SELE-A14-F16 selects, inverts and clears 10,000 options quickly', async () => {
    const big = Array.from({ length: 10000 }, (_, i) => `Row ${i + 1}`);
    const el = await create({ options: big, virtual: true, multiple: true });
    const start = performance.now();
    el.selectAllOptions();
    expect(el.getValue()).toHaveLength(10000);
    el.invertSelection();
    expect(el.getValue()).toHaveLength(0);
    el.selectAllOptions();
    el.deselectAll();
    expect(el.getValue()).toHaveLength(0);
    // Quadratic scans took tens of seconds here.
    expect(performance.now() - start).toBeLessThan(2000);
  });
});
