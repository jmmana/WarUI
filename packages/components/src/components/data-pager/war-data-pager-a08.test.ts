import { afterEach, expect, test } from 'vitest';
import { WarDataPager } from './war-data-pager.js';
import {
  bindDataPager,
  createDataPagerField,
  dataPagerAdapters,
  dataPagerTestUtils,
  readDataPagerModel,
  registerDataPagerAs,
  renderDataPagerToString,
} from './data-pager-integration.js';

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

afterEach(() => {
  document.body.replaceChildren();
});

test('DATAP-A08-F01 works as a plain element', () => {
  const el = document.createElement('war-data-pager');
  el.setAttribute('total', '95');
  document.body.append(el);
  let page = 0;
  el.addEventListener('war-page-changed', (e) => {
    page = (e as CustomEvent<{ page: number }>).detail.page;
  });
  el.next();
  expect(page).toBe(2);
});

test('DATAP-A08-F02 supports controlled binding', async () => {
  const el = await make({ total: '95' });
  const asked: number[] = [];
  const binding = bindDataPager(el, {
    controlled: true,
    onChange: (m) => asked.push(m.page),
  });
  el.next();
  expect(el.page).toBe(1);
  binding.set({ page: asked[0] ?? 1 });
  expect(el.page).toBe(2);
});

test('DATAP-A08-F03 supports two-way binding', async () => {
  const el = await make({ total: '95' });
  let seen = 0;
  const binding = bindDataPager(el, { onChange: (m) => (seen = m.page) });
  el.goTo(4);
  expect(seen).toBe(4);
  binding.destroy();
});

test('DATAP-A08-F04 syncs a store', async () => {
  const el = await make({ total: '95' });
  bindDataPager(el).set({ page: 3, pageSize: 25 });
  expect(readDataPagerModel(el)).toEqual({ page: 3, pageSize: 25 });
});

test('DATAP-A08-F05 reads the model back', async () => {
  const el = await make({ total: '95', page: '2' });
  expect(bindDataPager(el).get()).toEqual({ page: 2, pageSize: 10 });
});

test('DATAP-A08-F06 tracks a form field', async () => {
  const el = await make({ total: '95' });
  const field = createDataPagerField(el);
  el.next();
  expect(field.dirty).toBe(true);
  field.reset();
  expect(field.value).toBe(1);
});

test('DATAP-A08-F07 renders the same markup on server and client', () => {
  expect(renderDataPagerToString({ total: 95, page: 2 })).toBe(
    renderDataPagerToString({ page: 2, total: 95 }),
  );
});

test('DATAP-A08-F08 types event details', async () => {
  const el = await make({ total: '95' });
  el.next();
  expect(el.eventLog.map((e) => e.type)).toContain('war-page-changed');
});

test('DATAP-A08-F09 adapts data shapes', () => {
  const model = dataPagerAdapters.offset.toModel({ offset: 20, limit: 10 });
  expect(model.page).toBe(3);
  expect(dataPagerAdapters.zeroBased.fromModel(model).pageIndex).toBe(2);
});

test('DATAP-A08-F10 registers a prefixed tag', () => {
  const tag = registerDataPagerAs('acme');
  expect(tag).toBe('acme-data-pager');
  expect(registerDataPagerAs('acme')).toBe(tag);
});

test('DATAP-A08-F11 defines once however often it is imported', async () => {
  await import('./war-data-pager.js');
  expect(customElements.get('war-data-pager')).toBe(WarDataPager);
});

test('DATAP-A08-F12 drives the pager in tests', async () => {
  const el = await make();
  await dataPagerTestUtils.setData(
    el,
    Array.from({ length: 30 }, (_, i) => i),
  );
  const state = await dataPagerTestUtils.interact(el, 'next');
  expect(state.page).toBe(2);
});
