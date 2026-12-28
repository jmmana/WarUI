/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call */
import { afterEach, expect, it, vi } from 'vitest';
import './exports.js';

// Virtual columns together with a selection checkbox, cellStyle and pinned columns.

afterEach(() => document.body.replaceChildren());
const cols = (pin: (i: number) => boolean, n = 40) =>
  Array.from({ length: n }, (_, i) => ({
    field: `f${i}`,
    header: `F${i}`,
    width: '100px',
    ...(pin(i) ? { pinned: true } : {}),
  }));
const make = async (props: object) => {
  const el = document.createElement('war-data-view') as any;
  Object.assign(el, {
    keyField: 'id',
    layout: 'table',
    rowColumns: cols((i) => i === 0),
    data: Array.from({ length: 30 }, (_, id) => ({
      id,
      ...Object.fromEntries(
        Array.from({ length: 40 }, (_, i) => [`f${i}`, `${id}-${i}`]),
      ),
    })),
    ...props,
  });
  document.body.append(el);
  await vi.waitFor(() =>
    expect(
      el.shadowRoot!.querySelector('[data-war-row] [role=gridcell]'),
    ).not.toBeNull(),
  );
  await settle(el);
  return el;
};
const settle = async (el: any) => {
  for (let i = 0; i < 4; i++) {
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 20));
  }
};
const cells = (el: any, sel = '[data-war-row]') =>
  [
    ...el.shadowRoot
      .querySelector(sel)
      .querySelectorAll(':scope > [role=gridcell]'),
  ].map((c: any) => ({
    t: c.textContent.trim(),
    s: c.getAttribute('style'),
    i: c.getAttribute('aria-colindex'),
    box: !!c.querySelector('input'),
  }));
const V = { enabled: true, itemHeight: 32 };
it('checkbox + virtual columns: the pinned style lands on the data column, not on the box', async () => {
  const el = await make({
    selectionMode: 'checkbox',
    selectionOptions: {},
    virtualization: { ...V, columns: true },
  });
  const c = cells(el);
  const box = c.findIndex((x) => x.box);
  expect(box).toBeGreaterThanOrEqual(0);
  const f0 = c.find((x) => x.t === '0-0')!;
  expect(f0.i).toBe('1');
  expect(f0.s ?? '').toContain('sticky');
  const f1 = c.find((x) => x.t === '0-1')!;
  expect(f1.i).toBe('2');
});
it('checkbox at the end keeps its style after virtual columns go off', async () => {
  const p = {
    selectionMode: 'checkbox',
    selectionOptions: { checkboxPosition: 'end' },
  };
  const plain = cells(await make({ ...p, virtualization: V }));
  const el = await make({ ...p, virtualization: { ...V, columns: true } });
  el.virtualization = V;
  await settle(el);
  expect(cells(el)).toEqual(plain);
});
it('cellStyle works with virtual columns, off again and with a pinned column in the middle', async () => {
  const theme = {
    cellStyle: (_: any, column: any) =>
      column.field === 'f3'
        ? { classes: 'hot', tokens: { 'cell-color': 'on' } }
        : undefined,
  };
  const hot = (el: any) =>
    [
      ...el.shadowRoot.querySelector('[data-war-row]').querySelectorAll('.hot'),
    ].map(
      (c: any) =>
        c.textContent.trim() +
        '|' +
        (c.getAttribute('style') ?? '').includes('--war-dv-cell-color'),
    );
  const p = { theme, rowColumns: cols((i) => i === 2) };
  const el = await make({ ...p, virtualization: { ...V, columns: true } });
  expect.soft(hot(el)).toEqual(['0-3|true']);
  el.virtualization = V;
  await settle(el);
  expect.soft(hot(el)).toEqual(['0-3|true']);
});
it('cellStyle with columns in order (pinned first)', async () => {
  const theme = {
    cellStyle: (_: any, column: any) =>
      column.field === 'f3'
        ? { classes: 'hot', tokens: { 'cell-color': 'on' } }
        : undefined,
  };
  const hot = (el: any) =>
    [
      ...el.shadowRoot.querySelector('[data-war-row]').querySelectorAll('.hot'),
    ].map(
      (c: any) =>
        c.textContent.trim() +
        '|' +
        (c.getAttribute('style') ?? '').includes('--war-dv-cell-color'),
    );
  const el = await make({ theme, virtualization: { ...V, columns: true } });
  expect.soft(hot(el)).toEqual(['0-3|true']);
  el.requestUpdate();
  await settle(el);
  el.scrollLeft = 2500;
  el.dispatchEvent(new Event('scroll'));
  await settle(el);
  expect.soft(hot(el)).toEqual([]);
  el.scrollLeft = 0;
  el.dispatchEvent(new Event('scroll'));
  await settle(el);
  expect.soft(hot(el)).toEqual(['0-3|true']);
  el.virtualization = V;
  await settle(el);
  expect.soft(hot(el)).toEqual(['0-3|true']);
});
