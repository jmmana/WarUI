import { afterEach, expect, test, vi } from 'vitest';
import {
  transferListAll as all,
  transferListKey as press,
  transferListMake as make,
  transferListPart as part,
  transferListRecord as record,
  transferListRow as row,
  transferListWords as words,
} from './transfer-test-kit.js';
import { WarTransferList, transferApiMethods } from './war-transfer-list.js';
import type { TransferListPlugin } from './war-transfer-list.js';
import { createTransferList } from './transfer-headless.js';

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});
const gen = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ key: i, label: `Row ${i}` }));
const tick = async (el: WarTransferList) => {
  for (let i = 0; i < 4; i++) await Promise.resolve();
  await el.updateComplete;
};
const search = async (el: WarTransferList, q: string) => {
  const input = part(
    el,
    '[data-side="source"] .search-input',
  ) as HTMLInputElement;
  input.value = q;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 5));
  await el.updateComplete;
};
const targetOf = (el: WarTransferList) => [...(el.getValue() as string[])];

test('TRAN-A11-F01 onReady fires once with the handle that exposes the nine methods', async () => {
  const onReady = vi.fn();
  const el = await make({ onReady }, words);
  expect(onReady).toHaveBeenCalledTimes(1);
  const api = el.getApi();
  expect(onReady.mock.calls[0]?.[0]).toBe(api);
  el.requestUpdate();
  await el.updateComplete;
  expect(onReady).toHaveBeenCalledTimes(1);
  expect(api.isReady()).toBe(true);
  expect(api.version).toMatch(/^\d+\.\d+\.\d+$/);
  for (const name of transferApiMethods)
    expect(typeof (api as unknown as Record<string, unknown>)[name]).toBe(
      'function',
    );
  expect(el.getApi()).toBe(api);
});

test('TRAN-A11-F02 moveTo places valid ids at the index and reports skipped ones', async () => {
  const el = await make(
    { defaultValue: ['read'], isItemDisabled: (i: unknown) => i === 'share' },
    words,
  );
  const r = await el
    .getApi()
    .moveTo(['write', 'share', 'nope', 'audit'], 'right', {
      index: 0,
    });
  expect(r.movedKeys).toEqual(['write', 'audit']);
  expect(r.skipped?.map((s) => s.key).sort()).toEqual(['nope', 'share']);
  expect(r.skipped?.every((s) => typeof s.reason === 'string')).toBe(true);
  expect(targetOf(el)).toEqual(['write', 'audit', 'read']);
  const quiet = record(el, 'war-change');
  await el.getApi().moveTo(['delete'], 'right', { silent: true });
  expect(quiet).toHaveLength(0);
  expect(targetOf(el)).toContain('delete');
});

test('TRAN-A11-F03 moveAll honours the visible and all scopes', async () => {
  const el = await make({ searchable: true }, words);
  await search(el, 'wr');
  const r = await el.getApi().moveAll('toTarget', { scope: 'visible' });
  expect(r.movedKeys).toEqual(['write']);
  const el2 = await make({ searchable: true }, words);
  await search(el2, 'wr');
  const r2 = await el2.getApi().moveAll('toTarget', { scope: 'all' });
  expect(r2.movedKeys).toHaveLength(5);
});

test('TRAN-A11-F04 select modes and clear scopes', async () => {
  const el = await make({}, words);
  const api = el.getApi();
  expect(api.select(['read', 'write'], { list: 'left' })).toEqual([
    'read',
    'write',
  ]);
  api.select(['audit'], { list: 'left', mode: 'add' });
  expect(api.getSelection().left).toEqual(['read', 'write', 'audit']);
  api.select(['write', 'share'], { list: 'left', mode: 'toggle' });
  expect(api.getSelection().left.slice().sort()).toEqual([
    'audit',
    'read',
    'share',
  ]);
  await api.moveTo(['delete'], 'right');
  api.select(['delete'], { list: 'right' });
  api.clear('left');
  expect(api.getSelection().left).toEqual([]);
  expect(api.getSelection().right).toEqual(['delete']);
  api.clear('all');
  expect(api.getSelection().right).toEqual([]);
});

test('TRAN-A11-F05 selection events carry the diff and only fire on real change', async () => {
  const el = await make({}, words);
  const log = record(el, 'war-selectionchange');
  const api = el.getApi();
  api.select(['read'], { list: 'left' });
  expect(log).toHaveLength(1);
  expect(log[0]).toMatchObject({
    list: 'source',
    selected: ['read'],
    added: ['read'],
    removed: [],
  });
  api.select(['read'], { list: 'left' });
  expect(log).toHaveLength(1);
  const items = all(el, '[data-side="source"] .item');
  await press(el, items[0], ' ');
  const before = log.length;
  items[3]?.dispatchEvent(
    new MouseEvent('click', { bubbles: true, composed: true, shiftKey: true }),
  );
  await el.updateComplete;
  expect(log.length - before).toBeLessThanOrEqual(1);
  expect(log[log.length - 1]).toHaveProperty('cause');
  expect(log[log.length - 1]).toHaveProperty('lastInteracted');
});

test('TRAN-A11-F06 beforetransfer can be cancelled, excluded and awaited', async () => {
  const el = await make({}, words);
  const done = record(el, 'war-transfer');
  el.addEventListener('war-beforetransfer', (e) => e.preventDefault(), {
    once: true,
  });
  const blocked = await el.getApi().moveTo(['read'], 'right');
  expect(blocked.cancelled).toBe(true);
  expect(done).toHaveLength(0);
  el.addEventListener(
    'war-beforetransfer',
    (e) => {
      const d = (
        e as CustomEvent<{ exclude(ids: string[], reason: string): void }>
      ).detail;
      d.exclude(['write'], 'policy');
    },
    { once: true },
  );
  const r = await el.getApi().moveTo(['read', 'write'], 'right');
  expect(r.movedKeys).toEqual(['read']);
  expect(r.skipped).toContainEqual({ key: 'write', reason: 'policy' });
  vi.useFakeTimers();
  el.addEventListener(
    'war-beforetransfer',
    (e) =>
      (
        e as CustomEvent<{ waitUntil(p: Promise<void>): void }>
      ).detail.waitUntil(new Promise<void>((res) => setTimeout(res, 50))),
    { once: true },
  );
  const pending = el.getApi().moveTo(['audit'], 'right');
  await Promise.resolve();
  expect(el.transferPending).toBe(true);
  await vi.advanceTimersByTimeAsync(60);
  expect((await pending).movedKeys).toEqual(['audit']);
  expect(el.transferPending).toBe(false);
});

test('TRAN-A11-F07 the transfer event fires after commit with the moved set', async () => {
  const el = await make({}, words);
  let seen: string[] = [];
  el.addEventListener('war-transfer', () => {
    seen = targetOf(el);
  });
  const log = record(el, 'war-transfer');
  el.addEventListener(
    'war-beforetransfer',
    (e) =>
      (
        e as CustomEvent<{ exclude(ids: string[], reason: string): void }>
      ).detail.exclude(['write'], 'x'),
    { once: true },
  );
  await el.getApi().moveTo(['read', 'write'], 'right');
  expect(log).toHaveLength(1);
  expect(seen).toEqual(['read']);
  expect(log[0]).toMatchObject({ moved: ['read'], from: 'source' });
  expect(log[0]).toHaveProperty('targetKeys');
  expect(log[0]?.['excluded']).toEqual([{ key: 'write', reason: 'x' }]);
});

test('TRAN-A11-F08 scrollToItem reaches rows outside the window and resolves', async () => {
  const el = await make(
    { virtualization: true, itemHeight: 20, listHeight: 200, overscan: 2 },
    gen(5000),
  );
  const ok = await el.getApi().scrollToItem(4000, { align: 'start' });
  await tick(el);
  expect(ok).toBe(true);
  const labels = all(el, '[data-side="source"] .item .text').map((n) =>
    n.textContent?.trim(),
  );
  expect(labels).toContain('Row 4000');
  expect(await el.getApi().scrollToItem('missing-id')).toBe(false);
});

test('TRAN-A11-F09 focusItem moves roving focus and reports it', async () => {
  const el = await make({}, words);
  const api = el.getApi();
  expect(await api.focusItem('audit')).toBe(true);
  await tick(el);
  expect(api.getFocusedItem()).toEqual({ id: 'audit', list: 'source' });
  const rows = all(el, '[data-side="source"] .item');
  expect(rows.filter((r) => r.getAttribute('tabindex') === '0')).toHaveLength(
    1,
  );
  expect(
    rows.find((r) => r.getAttribute('tabindex') === '0')?.textContent,
  ).toContain('audit');
  expect(api.focusList('right')).toBe(true);
  expect(await api.focusItem('nope')).toBe(false);
});

test('TRAN-A11-F10 refresh drops deleted ids and keeps surviving selection', async () => {
  const el = await make({ defaultValue: ['write'] }, words);
  const api = el.getApi();
  api.select(['read', 'share'], { list: 'left' });
  el.items = words.filter((w) => w !== 'share' && w !== 'write');
  await api.refresh({ preserveSelection: true });
  await tick(el);
  expect(api.getSelection().left).toEqual(['read']);
  expect(targetOf(el)).toEqual([]);
  await api.refresh({ preserveSelection: false });
  expect(api.getSelection().left).toEqual([]);
});

test('TRAN-A11-F11 getState round-trips JSON and setState applies it silently once', async () => {
  const el = await make({ searchable: true }, words);
  await el.getApi().moveTo(['read'], 'right');
  const snap = el.getApi().getState();
  expect(JSON.parse(JSON.stringify(snap))).toEqual(snap);
  expect(snap).toHaveProperty('version');
  const other = await make({ searchable: true }, words);
  const upd = record(other, 'war-stateupdate');
  const changes = record(other, 'war-change');
  other.getApi().setState(snap);
  await other.updateComplete;
  expect(targetOf(other)).toEqual(['read']);
  expect(upd.length).toBeLessThanOrEqual(1);
  other.getApi().setState({ value: ['write'] }, { silent: true });
  expect(targetOf(other)).toEqual(['write']);
  expect(changes.length).toBeLessThanOrEqual(1);
});

test('TRAN-A11-F12 search events are typed and skip identical queries', async () => {
  const el = await make({ searchable: true }, words);
  const log = record(el, 'war-search');
  await search(el, 'wr');
  await search(el, 'wr');
  expect(log).toHaveLength(1);
  expect(log[0]).toMatchObject({
    list: 'source',
    query: 'wr',
    previousQuery: '',
    matchCount: 1,
  });
  await search(el, 'w');
  expect(log[1]).toMatchObject({ previousQuery: 'wr' });
});

test('TRAN-A11-F13 sort events include the previous state and are stable', async () => {
  const el = await make({}, [
    { key: 1, label: 'b', g: 1 },
    { key: 2, label: 'a', g: 1 },
    { key: 3, label: 'c', g: 0 },
  ]);
  const log = record(el, 'war-sort');
  el.setSort('source', 'g', 'asc');
  el.setSort('source', 'g', 'desc');
  expect(log).toHaveLength(2);
  expect(log[0]?.['previous']).toBeUndefined();
  expect(log[1]).toMatchObject({
    field: 'g',
    direction: 'desc',
    previous: { field: 'g', direction: 'asc' },
  });
  await el.updateComplete;
  const order = all(el, '[data-side="source"] .item .text').map((n) =>
    n.textContent?.trim(),
  );
  expect(order).toEqual(['b', 'a', 'c']);
});

test('TRAN-A11-F14 every dragstart has one dragend and preventDefault aborts', async () => {
  const el = await make({}, words);
  const starts = record(el, 'war-dragstart');
  const ends = record(el, 'war-dragend');
  const src = row(el, 'source', 'read');
  const dst =
    part(el, '[data-side="target"] .list') ?? part(el, '[data-side="target"]');
  const { transferListDrag } = await import('./transfer-test-kit.js');
  await transferListDrag(el, src, dst);
  expect(starts).toHaveLength(1);
  expect(ends).toHaveLength(1);
  expect(ends[0]).toHaveProperty('outcome');
  el.addEventListener('war-dragstart', (e) => e.preventDefault(), {
    once: true,
  });
  await transferListDrag(el, row(el, 'source', 'write'), dst);
  expect(starts).toHaveLength(2);
  expect(ends).toHaveLength(2);
  expect(ends[1]?.['outcome']).toBe('cancelled');
});

test('TRAN-A11-F15 reorder fires only within a list and carries the full order', async () => {
  const el = await make(
    { defaultValue: ['read', 'write', 'delete'], reorderable: true },
    words,
  );
  const log = record(el, 'war-reorder');
  await el.getApi().moveTo(['audit'], 'right');
  expect(log).toHaveLength(0);
  const vetoed = record(el, 'war-beforereorder');
  expect(el.getApi().moveWithin(['delete'], 0)).toBe(true);
  expect(vetoed).toHaveLength(1);
  expect(log).toHaveLength(1);
  expect(log[0]).toMatchObject({
    list: 'target',
    toIndex: 0,
    moved: ['delete'],
  });
  expect(log[0]?.['order']).toEqual(['delete', 'read', 'write', 'audit']);
  el.addEventListener('war-beforereorder', (e) => e.preventDefault(), {
    once: true,
  });
  expect(el.getApi().moveWithin(['audit'], 0)).toBe(false);
});

test('TRAN-A11-F16 on, off and once manage subscriptions', async () => {
  const el = await make({}, words);
  const api = el.getApi();
  const a = vi.fn();
  const off = api.on('transfer', a);
  const one = vi.fn();
  api.once('transfer', one);
  const any = vi.fn();
  api.on('*', any);
  await api.moveTo(['read'], 'right');
  await api.moveTo(['write'], 'right');
  expect(a).toHaveBeenCalledTimes(2);
  expect(one).toHaveBeenCalledTimes(1);
  expect(any.mock.calls.length).toBeGreaterThan(2);
  off();
  await api.moveTo(['share'], 'right');
  expect(a).toHaveBeenCalledTimes(2);
  const b = vi.fn();
  api.on('transfer', b);
  api.off('transfer', b);
  await api.moveTo(['audit'], 'right');
  expect(b).not.toHaveBeenCalled();
});

test('TRAN-A11-F17 a transaction batches updates and rolls back on throw', async () => {
  const el = await make({}, words);
  const api = el.getApi();
  const upd = record(el, 'war-stateupdate');
  const start = record(el, 'war-transactionstart');
  const end = record(el, 'war-transactionend');
  await api.transaction(async (a) => {
    await a.moveTo(['read'], 'right');
    await a.moveTo(['write'], 'right');
  });
  expect(start).toHaveLength(1);
  expect(end).toHaveLength(1);
  expect(upd).toHaveLength(1);
  expect(targetOf(el)).toEqual(['read', 'write']);
  await expect(
    api.transaction(async (a) => {
      await a.moveTo(['share'], 'right');
      throw new Error('boom');
    }),
  ).rejects.toThrow('boom');
  expect(targetOf(el)).toEqual(['read', 'write']);
});

test('TRAN-A11-F18 the headless state mirrors actions with no DOM', () => {
  const list = createTransferList({
    items: [
      { key: 'a', label: 'A' },
      { key: 'b', label: 'B' },
    ],
  });
  const seen = vi.fn();
  const stop = list.subscribe(seen);
  list.actions.toggle('source', 'a');
  list.actions.moveSelected('source');
  expect(list.state.target.map((i) => i.key)).toEqual(['a']);
  expect(seen).toHaveBeenCalled();
  stop();
  list.actions.moveAll('source');
  expect(list.state.target.map((i) => i.key)).toEqual(['a', 'b']);
  expect(document.body.childElementCount).toBe(0);
});

test('TRAN-A11-F19 prop getters link roles and compose consumer handlers', () => {
  const list = createTransferList({ items: [{ key: 'a', label: 'A' }] });
  expect(list.getListProps('source')).toMatchObject({ role: 'listbox' });
  expect(list.getItemProps('source', { key: 'a', label: 'A' })).toMatchObject({
    role: 'option',
    'aria-selected': false,
    tabIndex: 0,
  });
  expect(list.getSearchProps('source')).toMatchObject({ role: 'searchbox' });
  expect(list.getLiveRegionProps()).toMatchObject({ 'aria-live': 'polite' });
  expect(list.getTransferButtonProps('toTarget')).toHaveProperty('onClick');
  const built = vi.fn();
  const consumer = vi.fn((e: { preventDefault(): void }) => e.preventDefault());
  const merged = list.mergeProps({ onClick: built }, { onClick: consumer });
  let prevented = false;
  (merged['onClick'] as (e: unknown) => void)({
    get defaultPrevented() {
      return prevented;
    },
    preventDefault() {
      prevented = true;
    },
  });
  expect(consumer).toHaveBeenCalledTimes(1);
  expect(built).toHaveBeenCalledTimes(1);
});

test('TRAN-A11-F20 plugins set up once, tear down, and reject duplicates', async () => {
  const el = await make({}, words);
  const teardown = vi.fn();
  const setup = vi.fn(() => teardown);
  const plugin: TransferListPlugin = { name: 'p', version: '1.0.0', setup };
  el.getApi().use(plugin);
  expect(setup).toHaveBeenCalledTimes(1);
  const ctx = (setup.mock.calls[0] as unknown[] | undefined)?.[0] as {
    api: unknown;
    on: unknown;
  };
  expect(ctx.api).toBe(el.getApi());
  expect(typeof ctx.on).toBe('function');
  expect(() => el.getApi().use(plugin)).toThrow();
  expect(el.getApi().unuse('p')).toBe(true);
  expect(teardown).toHaveBeenCalledTimes(1);
  expect(el.getApi().unuse('p')).toBe(false);
  const el2 = await make({ plugins: [plugin] }, words);
  expect(setup).toHaveBeenCalledTimes(2);
  el2.remove();
});

test('TRAN-A11-F21 middleware runs in order per stage and abort halts the move', async () => {
  const el = await make({}, words);
  const api = el.getApi();
  const order: string[] = [];
  api.addMiddleware('validate', (c) => {
    order.push('v1');
    c.next();
  });
  api.addMiddleware('validate', (c) => {
    order.push('v2');
    c.next();
  });
  api.addMiddleware('transform', (c) => {
    order.push('t');
    c.items = c.items.filter((k) => k !== 'write');
    c.next();
  });
  const done = record(el, 'war-transfer');
  const r = await api.moveTo(['read', 'write'], 'right');
  expect(order).toEqual(['v1', 'v2', 't']);
  expect(r.movedKeys).toEqual(['read']);
  const off = api.addMiddleware('validate', (c) => c.abort('nope'));
  const stopped = await api.moveTo(['audit'], 'right');
  expect(stopped.cancelled).toBe(true);
  expect(stopped.reason).toBe('nope');
  expect(done).toHaveLength(1);
  off();
});
