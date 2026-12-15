import { afterEach, describe, expect, it, vi } from 'vitest';
import { html } from 'lit';
import './war-data-list.js';
import './full.js';
import type { WarDataList } from './war-data-list.js';
import type {
  WarDataListDiff,
  WarDataListObserver,
  WarDataListRequest,
} from './types.js';

const create = () => {
  const list = document.createElement(
    'war-data-list',
  ) as unknown as WarDataList;
  list.itemKey = 'id';
  list.textField = 'name';
  document.body.append(list);
  return list;
};
const rows = (list: WarDataList) => [
  ...list.shadowRoot!.querySelectorAll<HTMLElement>('[role="listitem"]'),
];
const settle = async (list: WarDataList) => {
  await Promise.resolve();
  await list.updateComplete;
  await Promise.resolve();
  await list.updateComplete;
};
const deferred = <T>() => {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
};
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const detailOf = (call: unknown[]) =>
  (call[0] as CustomEvent<Record<string, unknown>>).detail;

describe('WarDataList DATA-A01', () => {
  it('DATA-A01-F01 static arrays preserve order, emit once, empty and virtual windows', async () => {
    const list = create();
    const event = vi.fn();
    list.addEventListener('itemsChange', event);
    const timer = vi.spyOn(globalThis, 'setTimeout');
    const fetch = vi.spyOn(globalThis, 'fetch');
    list.items = [
      { id: 2, name: 'Second' },
      { id: 1, name: 'First' },
    ];
    await settle(list);
    expect(rows(list).map((row) => row.textContent?.trim())).toEqual([
      'Second',
      'First',
    ]);
    expect(event).toHaveBeenCalledTimes(1);
    expect(timer).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
    list.emptyTemplate = html`<p>No countries</p>`;
    list.items = [];
    await settle(list);
    expect(rows(list)).toHaveLength(0);
    expect(list.shadowRoot!.textContent).toContain('No countries');
    list.virtualize = true;
    list.items = Array.from({ length: 1000 }, (_, id) => ({
      id,
      name: `Country ${id}`,
    }));
    await settle(list);
    expect(rows(list)).toHaveLength(30);
    expect(rows(list)[0]!.getAttribute('aria-setsize')).toBe('1000');
  });

  it('DATA-A01-F02 reads paths, bracket keys, functions, escapes text and contains accessor errors', async () => {
    const list = create();
    const item = {
      id: 1,
      profile: { name: '<b>A</b>', 'email.address': 'a@example.test' },
    };
    list.items = [item];
    list.textField = 'profile.name';
    list.descriptionField = 'profile["email.address"]';
    await settle(list);
    expect(rows(list)[0]!.textContent).toContain('<b>A</b>');
    expect(rows(list)[0]!.querySelector('b')).toBeNull();
    expect(rows(list)[0]!.getAttribute('aria-label')).toBe('<b>A</b>');
    expect(rows(list)[0]!.textContent).toContain('a@example.test');
    const accessor = vi.fn(
      (value: unknown, index: number) =>
        `${(value as typeof item).id}:${index}`,
    );
    list.textField = accessor;
    await settle(list);
    expect(accessor).toHaveBeenCalledWith(item, 0);
    expect(rows(list)[0]!.textContent).toContain('1:0');
    list.textField = 'missing.path';
    await settle(list);
    expect(rows(list)[0]!.getAttribute('aria-label')).toBe('');
    const warning = vi
      .spyOn(console, 'warn')
      .mockImplementation(() => undefined);
    list.textField = () => {
      throw new Error('bad accessor');
    };
    await settle(list);
    expect(warning).toHaveBeenCalled();
    expect(list.fieldAccessor(item, () => null)).toBe('');
  });

  it('DATA-A01-F03 preserves keyed DOM, focus and selection and reports collisions', async () => {
    const list = create();
    const a = { id: 1, name: 'One' },
      b = { id: '1', name: 'String one' };
    list.items = [a, b];
    await settle(list);
    const first = rows(list)[0]!;
    first.focus();
    list.selectedKeys = [1];
    list.items = [b, a];
    await settle(list);
    expect(rows(list)[1]).toBe(first);
    expect(list.shadowRoot!.activeElement).toBe(first);
    expect(rows(list)[1]!.getAttribute('aria-current')).toBe('true');
    expect(rows(list)[1]!.getAttribute('aria-posinset')).toBe('2');
    expect(list.getItemByKey(1)).toBe(a);
    expect(list.getItemByKey('1')).toBe(b);
    const collision = vi.fn();
    list.addEventListener('keyCollision', collision);
    list.items = [a, { ...a }];
    await settle(list);
    expect(detailOf(collision.mock.calls[0]!).indices).toEqual([0, 1]);
    expect(list.getItemByKey(1)).toBe(a);
    expect(list.getItemByKey('missing')).toBeUndefined();
  });

  it('DATA-A01-F04 renders only changed references and warns on sampled mutations', async () => {
    const list = create();
    const a = { id: 1, name: 'One' },
      b = Object.freeze({ id: 2, name: 'Two' });
    const template = vi.fn((item: unknown) => html`${(item as typeof a).name}`);
    list.itemTemplate = template;
    list.items = [a, b];
    await settle(list);
    template.mockClear();
    list.items = [{ ...a, name: 'Updated' }, b];
    await settle(list);
    expect(template).toHaveBeenCalledTimes(1);
    expect(list.renderCount.get(2)).toBe(1);
    template.mockClear();
    list.items = [...list.items];
    await settle(list);
    expect(template).not.toHaveBeenCalled();
    const same = list.items;
    list.items = same;
    await settle(list);
    expect(template).not.toHaveBeenCalled();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    (same[0] as typeof a).name = 'Mutated';
    list.items = same;
    await settle(list);
    expect(warn).toHaveBeenCalled();
    expect(rows(list)[0]!.textContent).toContain('Updated');
  });

  it('DATA-A01-F05 observes array and nested mutations, restores raw array and supports manual refresh', async () => {
    const list = create();
    list.trackingMode = 'mutable';
    list.observeMutations = true;
    list.textField = 'profile.name';
    const raw = [
      { id: 1, profile: { name: 'One' } },
      { id: 2, profile: { name: 'Two' } },
    ];
    list.items = raw;
    await settle(list);
    const observed = list.items as typeof raw;
    observed.push({ id: 3, profile: { name: 'Three' } });
    await settle(list);
    expect(rows(list)).toHaveLength(3);
    observed[0]!.profile.name = 'Edited';
    await settle(list);
    expect(rows(list)[0]!.textContent).toContain('Edited');
    observed.reverse();
    observed.sort((a, b) => a.id - b.id);
    observed.splice(1, 1);
    observed.pop();
    await settle(list);
    expect(rows(list)).toHaveLength(1);
    list.observeMutations = false;
    await settle(list);
    expect(list.items).toBe(raw);
    raw[0]!.profile.name = 'Manual';
    await settle(list);
    expect(rows(list)[0]!.textContent).toContain('Edited');
    list.refreshItem(1);
    await settle(list);
    expect(rows(list)[0]!.textContent).toContain('Manual');
    const events = vi.fn();
    list.addEventListener('itemsChange', events);
    raw.push({ id: 4, profile: { name: 'Four' } });
    list.refresh();
    list.refresh();
    await settle(list);
    expect(events).toHaveBeenCalledTimes(1);
    expect(rows(list)).toHaveLength(2);
  });

  it('DATA-A01-F06 emits a combined linear diff with moves and optional polite summaries', async () => {
    const list = create();
    const a = { id: 'a', name: 'A' },
      b = { id: 'b', name: 'B' },
      c = { id: 'c', name: 'C' };
    list.items = [a, b, c];
    await settle(list);
    let diff!: WarDataListDiff;
    list.addEventListener('itemsChange', (event) => {
      diff = (event as CustomEvent<{ diff: WarDataListDiff }>).detail.diff;
    });
    list.announceChanges = true;
    list.animateChanges = true;
    list.items = [c, { ...a, name: 'New A' }, { id: 'd', name: 'D' }];
    await settle(list);
    expect(diff).toEqual({
      inserted: ['d'],
      updated: ['a'],
      removed: ['b'],
      moved: [
        { key: 'c', from: 2, to: 0 },
        { key: 'a', from: 0, to: 1 },
      ],
    });
    expect(
      list.shadowRoot!.querySelector('[aria-live="polite"]')!.textContent,
    ).toContain('1 added, 1 updated, 1 removed');
    expect(rows(list)[0]!.classList.contains('changed')).toBe(true);
    expect(WarDataListStyles(list)).toContain('prefers-reduced-motion');
    list.virtualize = true;
    list.items = Array.from({ length: 10000 }, (_, id) => ({
      id,
      name: `${id}`,
    }));
    await settle(list);
    list.items = [...list.items].reverse();
    await settle(list);
    expect(diff.moved).toHaveLength(10000);
  });

  it('DATA-A01-F07 handles loading delay, stale promises, invalid results and timeouts', async () => {
    vi.useFakeTimers();
    const list = create();
    const states: string[] = [];
    expect(list.dataState).toBe('idle');
    list.addEventListener('dataStateChange', (event) =>
      states.push((event as CustomEvent<{ state: string }>).detail.state),
    );
    const first = deferred<unknown[]>();
    list.dataSource = first.promise;
    await settle(list);
    expect(list.dataState).toBe('loading');
    expect(list.shadowRoot!.querySelector('[role="status"]')).toBeNull();
    expect(
      list
        .shadowRoot!.querySelector('[role="list"]')!
        .getAttribute('aria-busy'),
    ).toBe('true');
    await vi.advanceTimersByTimeAsync(200);
    await settle(list);
    expect(list.shadowRoot!.querySelector('[role="status"]')).not.toBeNull();
    list.dataSource = Promise.resolve([{ id: 2, name: 'Latest' }]);
    await settle(list);
    first.resolve([{ id: 1, name: 'Stale' }]);
    await settle(list);
    expect(list.items).toEqual([{ id: 2, name: 'Latest' }]);
    expect(states).toContain('ready');
    list.dataSource = Promise.resolve(4 as unknown as unknown[]);
    await settle(list);
    expect(list.dataState).toBe('error');
    list.timeout = 10;
    list.dataSource = new Promise(() => undefined);
    await settle(list);
    await vi.advanceTimersByTimeAsync(10);
    await settle(list);
    expect(list.dataState).toBe('error');
  });

  it('DATA-A01-F08 retries with bounded backoff, filters errors, emits each failure and retains stale rows', async () => {
    vi.useFakeTimers();
    const list = create();
    list.items = [{ id: 1, name: 'Stale' }];
    await settle(list);
    list.keepStaleOnError = true;
    list.retryPolicy = {
      maxAttempts: 3,
      baseDelay: 100,
      jitter: 0,
      maxDelay: 150,
    };
    const source = vi
      .fn()
      .mockRejectedValueOnce(new Error('first'))
      .mockRejectedValueOnce(new Error('second'))
      .mockResolvedValue([{ id: 2, name: 'Ready' }]);
    const errors = vi.fn();
    list.addEventListener('dataError', errors);
    list.dataSource = source;
    await settle(list);
    expect(errors).toHaveBeenCalledTimes(1);
    expect(detailOf(errors.mock.calls[0]!)).toMatchObject({
      attempt: 1,
      willRetry: true,
    });
    expect(rows(list)[0]!.textContent).toContain('Stale');
    expect(
      list.shadowRoot!.querySelector('[role="alert"] button'),
    ).not.toBeNull();
    await vi.advanceTimersByTimeAsync(99);
    expect(source).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    await settle(list);
    expect(source).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(149);
    expect(source).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(1);
    await settle(list);
    expect(source).toHaveBeenCalledTimes(3);
    expect(list.dataState).toBe('ready');
    list.dataSource = () =>
      Promise.reject(Object.assign(new Error('http'), { status: 404 }));
    await settle(list);
    expect(detailOf(errors.mock.calls.at(-1)!).willRetry).toBe(false);
    list.retryPolicy = { maxAttempts: 2, retryOn: () => false };
    list.retry();
    await settle(list);
    expect(detailOf(errors.mock.calls.at(-1)!).attempt).toBe(1);
    expect(detailOf(errors.mock.calls.at(-1)!).willRetry).toBe(false);
  });

  it('DATA-A01-F09 aborts superseded, manual and unmounted requests even when signals are ignored', async () => {
    const list = create();
    const pending = deferred<unknown[]>();
    const requests: WarDataListRequest[] = [];
    const aborts = vi.fn(),
      errors = vi.fn();
    list.addEventListener('dataAbort', aborts);
    list.addEventListener('dataError', errors);
    list.dataSource = (request) => {
      requests.push(request);
      return pending.promise;
    };
    await settle(list);
    list.dataSource = (request) => {
      requests.push(request);
      return new Promise(() => undefined);
    };
    await settle(list);
    expect(requests[0]!.signal.aborted).toBe(true);
    expect(list.dataState).toBe('loading');
    pending.resolve([{ id: 1, name: 'Ignored' }]);
    await settle(list);
    expect(list.items).toEqual([]);
    list.abortPending();
    expect(requests[1]!.signal.aborted).toBe(true);
    expect(list.dataState).toBe('idle');
    list.retry();
    await settle(list);
    list.remove();
    expect(requests[2]!.signal.aborted).toBe(true);
    expect(aborts.mock.calls.map((call) => detailOf(call).reason)).toEqual([
      'superseded',
      'manual',
      'unmount',
    ]);
    expect(errors).not.toHaveBeenCalled();
  });

  it('DATA-A01-F10 coalesces streams, swaps subscriptions and returns pending iterators', async () => {
    vi.useFakeTimers();
    const list = create();
    let observer!: WarDataListObserver;
    const unsubscribe = vi.fn();
    list.dataSource = {
      subscribe(value) {
        observer = value;
        value.next([{ id: 0, name: 'Sync' }]);
        return { unsubscribe };
      },
    };
    await settle(list);
    const events = vi.fn();
    list.addEventListener('itemsChange', events);
    observer.next([{ id: 1, name: 'First' }]);
    observer.next([{ id: 2, name: 'Last' }]);
    await vi.advanceTimersByTimeAsync(20);
    await settle(list);
    expect(list.items).toEqual([{ id: 2, name: 'Last' }]);
    expect(events).toHaveBeenCalledTimes(1);
    observer.complete();
    observer.error(new Error('ignored'));
    await settle(list);
    expect(list.dataState).toBe('complete');
    expect(unsubscribe).toHaveBeenCalledTimes(1);
    const returned = vi.fn().mockResolvedValue({ done: true });
    list.dataSource = {
      [Symbol.asyncIterator]() {
        return { next: () => new Promise(() => undefined), return: returned };
      },
    };
    await settle(list);
    list.remove();
    expect(returned).toHaveBeenCalledTimes(1);
    const second = create();
    let old!: WarDataListObserver;
    const stop = vi.fn();
    second.dataSource = {
      subscribe(value) {
        old = value;
        return stop;
      },
    };
    await settle(second);
    second.dataSource = {
      subscribe() {
        expect(stop).toHaveBeenCalledTimes(1);
        return () => undefined;
      },
    };
    await settle(second);
    old.next([{ id: 99 }]);
    await vi.advanceTimersByTimeAsync(20);
    expect(second.items).toEqual([]);
  });

  it('DATA-A01-F11 applies atomic shallow patches and skips invalid operations without throwing', async () => {
    const list = create();
    const original = { id: 1, name: 'One', nested: { value: 1 } };
    list.items = [original, { id: 2, name: 'Two' }];
    await settle(list);
    const errors = vi.fn(),
      changes = vi.fn();
    list.addEventListener('patchError', errors);
    list.addEventListener('itemsChange', changes);
    list.applyPatch([
      { type: 'update', key: 1, changes: { name: 'Updated' } },
      { type: 'remove', key: 2 },
      { type: 'add', key: 3, item: { id: 3, name: 'Three' } },
      { type: 'move', key: 1, index: 900 },
      { type: 'update', key: 404, changes: { name: 'Invalid' } },
    ]);
    await settle(list);
    expect(list.items.map((item) => (item as { id: number }).id)).toEqual([
      3, 1,
    ]);
    expect(list.items[1]).not.toBe(original);
    expect((list.items[1] as typeof original).nested).toBe(original.nested);
    expect(changes).toHaveBeenCalledTimes(1);
    expect(errors).toHaveBeenCalledTimes(1);
    expect(original.name).toBe('One');
    expect(() =>
      list.applyPatch([null as unknown as { type: 'remove'; key: number }]),
    ).not.toThrow();
    expect(errors).toHaveBeenCalledTimes(2);
  });

  it('DATA-A01-F12 sends provider schema, accepts sync responses and validates metadata', async () => {
    const list = create();
    const order: string[] = [];
    list.addEventListener('dataRequest', () => order.push('request'));
    list.addEventListener('dataLoad', () => order.push('load'));
    list.start = 20;
    list.count = 2;
    list.sort = { field: 'name', direction: 'asc' };
    list.filter = 'term';
    list.cursor = 'cursor';
    const provider = vi.fn((request: WarDataListRequest) => {
      expect(request.signal).toBeInstanceOf(AbortSignal);
      return {
        items: [{ id: 20, name: 'Page' }],
        total: 100,
        nextCursor: 'next',
        hasMore: true,
      };
    });
    list.dataProvider = provider;
    await settle(list);
    expect(provider.mock.calls[0]![0]).toMatchObject({
      start: 20,
      count: 2,
      sort: list.sort,
      filter: 'term',
      cursor: 'cursor',
    });
    expect(order).toEqual(['request', 'load']);
    expect(list.total).toBe(100);
    expect(list.nextCursor).toBe('next');
    expect(rows(list)[0]!.getAttribute('aria-setsize')).toBe('100');
    expect(rows(list)[0]!.getAttribute('aria-posinset')).toBe('21');
    list.filter = 'new';
    await settle(list);
    expect(provider).toHaveBeenCalledTimes(2);
    list.dataProvider = () => ({ items: [{ id: 1 }], total: -1 });
    await settle(list);
    expect(list.dataState).toBe('error');
    expect(
      list.shadowRoot!.querySelector('[role="alert"]')!.textContent,
    ).toContain('total');
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    list.dataProvider = {
      getData: () =>
        Promise.resolve({ items: [{ id: 1 }, { id: 2 }, { id: 3 }] }),
    };
    await settle(list);
    expect(list.items).toHaveLength(2);
    expect(rows(list)[0]!.getAttribute('aria-setsize')).toBe('-1');
  });
});
function WarDataListStyles(list: WarDataList): string {
  const styles = (list.constructor as unknown as { styles: unknown }).styles;
  return [styles]
    .flat(Infinity)
    .map((entry) => (entry as { cssText: string }).cssText)
    .join('');
}
