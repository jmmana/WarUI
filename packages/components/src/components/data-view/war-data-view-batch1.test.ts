import { afterEach, describe, expect, it, vi } from 'vitest';
import { html } from 'lit';
import type { WarDataView } from './war-data-view.js';
import type {
  WarDataViewItem,
  WarDataViewObserver,
  WarDataViewStateChange,
} from './types.js';
import './war-data-view.js';
import './exports.js';

function view(): WarDataView {
  const element = document.createElement(
    'war-data-view',
  ) as unknown as WarDataView;
  element.keyField = 'id';
  return element;
}
async function mount(element: WarDataView): Promise<void> {
  document.body.append(element);
  await element.updateComplete;
}
function deferred() {
  let resolve!: (items: WarDataViewItem[]) => void;
  let reject!: (cause: unknown) => void;
  const promise = new Promise<WarDataViewItem[]>((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}
const rows = (element: WarDataView) =>
  element.shadowRoot!.querySelectorAll<HTMLElement>('[role="row"][tabindex]');
const content = (element: WarDataView) => element.shadowRoot!.textContent;
afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('WarDataView DATA-A01 data lifecycle', () => {
  it('DATA-A01-F01 binds local arrays synchronously and reports every assignment once', async () => {
    const element = view();
    const states: WarDataViewStateChange[] = [];
    element.onLoadStateChange = (change) => states.push(change);
    const changed = vi.fn();
    element.onDataChange = changed;
    element.data = [{ id: 1 }, { id: 2 }];
    await mount(element);
    expect(element.loadState).toBe('loaded');
    expect(rows(element)).toHaveLength(2);
    expect(states.map((state) => state.current)).toEqual(['loaded']);
    expect(changed).toHaveBeenCalledExactlyOnceWith(2);
    element.data = [{ id: 2 }, { id: 1 }];
    await element.updateComplete;
    expect([...rows(element)].map((row) => row.textContent?.trim())).toEqual([
      '2',
      '1',
    ]);
    element.data = [];
    await element.updateComplete;
    expect(element.loadState).toBe('empty');
    expect(content(element)).toContain('No data');
    element.data = null;
    await element.updateComplete;
    expect(element.loadState).toBe('empty');
    expect(changed).toHaveBeenCalledTimes(4);
    element.data = undefined;
    await element.updateComplete;
    expect(element.loadState).toBe('idle');
    element.data = Array.from({ length: 5000 }, (_, id) => ({ id }));
    await element.updateComplete;
    expect(rows(element)).toHaveLength(5000);
  });

  it('DATA-A01-F02 retains keyed nodes, focus and selection and distinguishes numeric keys', async () => {
    const element = view();
    element.data = [{ id: 1 }, { id: '1' }];
    element.selectedKeys = [1];
    await mount(element);
    const first = rows(element)[0]!;
    first.focus();
    element.data = [{ id: '1' }, { id: 1 }];
    await element.updateComplete;
    expect(element.selectedKeys).toEqual([1]);
    expect(rows(element)[1]).toBe(first);
    expect(element.shadowRoot!.activeElement).toBe(first);
    expect(element.getItemByKey(1)).toEqual({ id: 1 });
    expect(element.getItemByKey('1')).toEqual({ id: '1' });
    expect(element.getItemByKey('missing')).toBeUndefined();
    const duplicate = vi.fn();
    element.onDuplicateKey = duplicate;
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    element.data = [
      { id: 1, name: 'first' },
      { id: 1, name: 'second' },
    ];
    await element.updateComplete;
    expect(duplicate).toHaveBeenCalledWith(1);
    expect(element.getItemByKey(1)?.name).toBe('first');
    expect(rows(element)).toHaveLength(1);
    element.keyFn = (item) => String(item.name);
    await element.updateComplete;
    expect(element.getItemByKey('second')?.name).toBe('second');
  });

  it('DATA-A01-F03 manages asynchronous lifecycle, autoload and unmount races', async () => {
    const element = view();
    const pending = deferred();
    element.autoLoad = false;
    element.data = () => pending.promise;
    const states: WarDataViewStateChange[] = [];
    element.onLoadStateChange = (change) => states.push(change);
    element.loadingTemplate = () => html`Please wait`;
    await mount(element);
    expect(element.loadState).toBe('idle');
    const loading = element.load();
    await element.updateComplete;
    expect(content(element)).toContain('Please wait');
    pending.resolve([{ id: 1 }]);
    await loading;
    await element.updateComplete;
    expect(states).toEqual([
      { previous: 'idle', current: 'loading', reason: 'request' },
      { previous: 'loading', current: 'loaded', reason: 'resolved' },
    ]);
    expect(content(element)).not.toContain('Please wait');
    const late = deferred();
    element.data = late.promise;
    element.autoLoad = true;
    await element.updateComplete;
    expect(element.loadState).toBe('loading');
    element.remove();
    const state = element.loadState;
    late.resolve([{ id: 2 }]);
    await Promise.resolve();
    await Promise.resolve();
    expect(element.loadState).toBe(state);
    const empty = view();
    empty.data = Promise.resolve([]);
    await mount(empty);
    await empty.updateComplete;
    expect(empty.loadState).toBe('empty');
  });

  it('DATA-A01-F04 distinguishes filtered emptiness, retains headers and supports interactive templates', async () => {
    const element = view();
    element.columns = [{ field: 'id', label: 'Identifier' }];
    element.emptyTemplate = () => html`Nothing here`;
    element.noResultsTemplate = () =>
      html`No matches
        <button
          @click=${() => {
            element.filter = undefined;
          }}
        >
          Clear filter
        </button>`;
    element.data = [];
    await mount(element);
    expect(element.emptyReason).toBe('no-data');
    expect(content(element)).toContain('Nothing here');
    expect(
      element.shadowRoot!.querySelector('[role="columnheader"]')?.textContent,
    ).toBe('Identifier');
    element.data = [{ id: 1 }];
    element.filter = () => false;
    await element.updateComplete;
    expect(element.loadState).toBe('empty');
    expect(element.emptyReason).toBe('filtered');
    const button = element.shadowRoot!.querySelector('button')!;
    button.focus();
    expect(element.shadowRoot!.activeElement).toBe(button);
    button.click();
    await element.updateComplete;
    expect(element.loadState).toBe('loaded');
    element.filter = () => false;
    element.noResultsTemplate = undefined;
    await element.updateComplete;
    expect(content(element)).toContain('Nothing here');
    element.emptyTemplate = () => {
      throw new Error('template');
    };
    await element.updateComplete;
    expect(content(element)).toContain('Unable to display');
  });

  it('DATA-A01-F05 normalizes failures, retries saved query and retains data on background errors', async () => {
    const element = view();
    element.autoLoad = false;
    let fail = true;
    const queries: unknown[] = [];
    element.query = { search: 'saved' };
    element.data = ({ query }) => {
      queries.push(query);
      return fail
        ? Promise.reject(
            Object.assign(new Error('Unavailable'), {
              status: 500,
              code: 'DOWN',
            }),
          )
        : Promise.resolve([{ id: 1 }]);
    };
    const errors = vi.fn();
    element.onError = errors;
    await mount(element);
    await element.load();
    await element.updateComplete;
    await Promise.resolve();
    expect(element.error).toMatchObject({
      message: 'Unavailable',
      status: 500,
      code: 'DOWN',
      retryable: true,
      cause: { status: 500 },
    });
    expect(errors).toHaveBeenCalledTimes(1);
    expect(element.shadowRoot!.querySelector('[role="alert"]')).not.toBeNull();
    expect(element.shadowRoot!.activeElement?.tagName).toBe('BUTTON');
    fail = false;
    element.query = { search: 'new' };
    await element.retry();
    await element.updateComplete;
    expect(queries).toEqual([{ search: 'saved' }, { search: 'saved' }]);
    expect(element.loadState).toBe('loaded');
    element.keepDataOnError = true;
    fail = true;
    rows(element)[0]!.focus();
    await element.refresh();
    await element.updateComplete;
    expect(rows(element)).toHaveLength(1);
    expect(element.shadowRoot!.activeElement).toBe(rows(element)[0]);
    element.errorTemplate = () => {
      throw new Error('bad template');
    };
    await element.updateComplete;
    expect(content(element)).toContain('Unable to display');
    element.data = () => {
      const failure = deferred();
      failure.reject('offline');
      return failure.promise;
    };
    await element.load();
    expect(element.error?.message).toBe('offline');
  });

  it('DATA-A01-F06 refreshes without blanking, preserves scroll and uses full loading for reload', async () => {
    const element = view();
    element.autoLoad = false;
    let pending = deferred();
    element.data = () => pending.promise;
    await mount(element);
    const initial = element.load();
    pending.resolve([{ id: 1 }]);
    await initial;
    element.selectedKeys = [1];
    element.scrollTop = 120;
    await element.updateComplete;
    const row = rows(element)[0]!;
    row.focus();
    pending = deferred();
    const refresh = element.refresh();
    await element.updateComplete;
    expect(element.loadState).toBe('refreshing');
    expect(rows(element)[0]).toBe(row);
    expect(
      element
        .shadowRoot!.querySelector('[role="grid"]')
        ?.getAttribute('aria-busy'),
    ).toBe('true');
    pending.resolve([{ id: 1 }, { id: 2 }]);
    await refresh;
    await element.updateComplete;
    expect(element.scrollTop).toBe(120);
    expect(element.selectedKeys).toEqual([1]);
    expect(element.shadowRoot!.activeElement).toBe(row);
    expect(content(element)).toContain('2 items');
    pending = deferred();
    const reload = element.reload();
    await element.updateComplete;
    expect(element.loadState).toBe('loading');
    expect(rows(element)).toHaveLength(0);
    pending.resolve([]);
    await reload;
    expect(element.loadState).toBe('empty');
    element.data = undefined;
    pending = deferred();
    element.data = () => pending.promise;
    const fromIdle = element.refresh();
    expect(element.loadState).toBe('loading');
    pending.resolve([]);
    await fromIdle;
  });

  it('DATA-A01-F07 diffs immutable rows by reference and warns about in-place mutation', async () => {
    const element = view();
    const a = { id: 1, name: 'A' };
    const b = { id: 2, name: 'B' };
    const rendered = vi.fn();
    element.onRowsRendered = rendered;
    element.data = [a, b];
    await mount(element);
    rendered.mockClear();
    const first = rows(element)[0]!;
    first.focus();
    element.data = [a, { ...b, name: 'B2' }];
    await element.updateComplete;
    expect(rendered).toHaveBeenCalledExactlyOnceWith([2]);
    expect(element.rowRenderCount.get(1)).toBe(1);
    expect(element.rowRenderCount.get(2)).toBe(2);
    expect(element.shadowRoot!.activeElement).toBe(first);
    const current = [...element.items];
    rendered.mockClear();
    element.data = [...current];
    await element.updateComplete;
    expect(rendered).not.toHaveBeenCalled();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    a.name = 'mutated';
    element.data = [...current];
    await element.updateComplete;
    expect(warn).toHaveBeenCalled();
    expect(rows(element)[0]!.textContent).toContain('A');
    expect(rows(element)[0]!.textContent).not.toContain('mutated');
    element.data = [current[1]!, a];
    await element.updateComplete;
    expect(rows(element)[1]).toBe(first);
    expect(element.rowRenderCount.get(1)).toBe(1);
  });

  it('DATA-A01-F08 supports targeted mutable notifications and batches renders', async () => {
    const element = view();
    element.updateMode = 'mutable';
    const a = { id: 1, value: 10 };
    element.data = [a, { id: 2, value: 20 }];
    await mount(element);
    a.value = 11;
    element.requestUpdate();
    await element.updateComplete;
    expect(rows(element)[0]!.textContent).toContain('10');
    element.notifyChanged(1);
    await element.updateComplete;
    expect(rows(element)[0]!.textContent).toContain('11');
    const rendered = vi.fn();
    element.onRowsRendered = rendered;
    element.batchUpdates(() => {
      element.setItemField(1, 'value', 12);
    });
    await Promise.resolve();
    element.batchUpdates(() => {
      element.setItemField(1, 'value', 13);
    });
    await element.updateComplete;
    expect(rendered).toHaveBeenCalledExactlyOnceWith([1]);
    expect(element.rowRenderCount.get(2)).toBe(1);
    expect(element.getItemByKey(1)?.value).toBe(13);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    element.notifyChanged(99);
    await element.updateComplete;
    expect(warn).toHaveBeenCalledWith('WarDataView unknown key', 99);
    element.setItemField(1, 'id', 3);
    await element.updateComplete;
    expect(element.getItemByKey(1)).toBeUndefined();
    expect(element.getItemByKey(3)?.value).toBe(13);
  });

  it('DATA-A01-F09 applies incremental operations, merge/replace, filtering, sorting and selection pruning', async () => {
    const element = view();
    element.data = [{ id: 2, name: 'keep' }];
    element.insertPosition = 'sorted';
    element.compare = (a, b) => Number(a.id) - Number(b.id);
    await mount(element);
    const changed = vi.fn();
    element.onItemsChanged = changed;
    void element.addItems([{ id: 3 }, { id: 1 }]);
    await element.updateComplete;
    expect([...rows(element)].map((row) => row.textContent?.trim())).toEqual([
      '1',
      '2 · keep',
      '3',
    ]);
    expect(changed).toHaveBeenLastCalledWith({
      added: [3, 1],
      updated: [],
      removed: [],
    });
    expect(() => element.addItems({ id: 2 })).toThrow('duplicate key');
    void element.updateItems({ id: 2, value: 4 });
    await element.updateComplete;
    expect(element.getItemByKey(2)).toEqual({ id: 2, name: 'keep', value: 4 });
    void element.updateItems([{ id: 2, value: 5 }], true);
    await element.updateComplete;
    expect(element.getItemByKey(2)).toEqual({ id: 2, value: 5 });
    element.upsertItems([{ id: 2, value: 6 }, { id: 4 }]);
    await element.updateComplete;
    expect(changed).toHaveBeenLastCalledWith({
      added: [4],
      updated: [2],
      removed: [],
    });
    element.selectedKeys = [2, 4];
    void element.removeItems([2, element.getItemByKey(4)!]);
    await element.updateComplete;
    expect(element.selectedKeys).toEqual([]);
    expect(element.itemCount).toBe(2);
    expect(
      element
        .shadowRoot!.querySelector('[role="grid"]')
        ?.getAttribute('aria-rowcount'),
    ).toBe('2');
    element.filter = (item) => item.id === 1;
    await element.updateComplete;
    expect(rows(element)).toHaveLength(1);
    void element.removeItems(1);
    await element.updateComplete;
    expect(element.emptyReason).toBe('filtered');
  });

  it('DATA-A01-F10 binds and coalesces streams, buffers pause, and cancels subscriptions/iterators once', async () => {
    vi.useFakeTimers();
    const element = view();
    element.autoLoad = false;
    let observer!: WarDataViewObserver;
    const unsubscribe = vi.fn();
    element.data = {
      subscribe: (value) => {
        observer = value;
        value.next([{ id: 1 }]);
        return { unsubscribe };
      },
    };
    await mount(element);
    await element.load();
    await vi.advanceTimersByTimeAsync(20);
    await element.updateComplete;
    expect(element.loadState).toBe('loaded');
    expect(element.itemCount).toBe(1);
    element.pauseStream();
    observer.next([{ id: 2 }]);
    await vi.advanceTimersByTimeAsync(20);
    expect(element.getItemByKey(1)).toBeDefined();
    element.resumeStream();
    await element.updateComplete;
    expect(element.getItemByKey(2)).toBeDefined();
    element.streamMode = 'changeset';
    observer.next({ added: [{ id: 3 }], updated: [{ id: 2, value: 9 }] });
    observer.next({ removed: [3] });
    await vi.advanceTimersByTimeAsync(20);
    await element.updateComplete;
    expect(element.items).toEqual([{ id: 2, value: 9 }]);
    const complete = vi.fn();
    element.onStreamComplete = complete;
    observer.complete();
    expect(complete).toHaveBeenCalledTimes(1);
    observer.next([{ id: 9 }]);
    element.remove();
    element.remove();
    expect(unsubscribe).toHaveBeenCalledTimes(1);
    const returned = vi.fn(() =>
      Promise.resolve({ done: true as const, value: undefined }),
    );
    element.data = {
      [Symbol.asyncIterator]: () => ({
        next: () =>
          new Promise<IteratorResult<WarDataViewItem[]>>(() => undefined),
        return: returned,
      }),
    };
    await mount(element);
    await element.load();
    element.remove();
    expect(returned).toHaveBeenCalledTimes(1);
    element.data = {
      subscribe: (value) => {
        observer = value;
        return unsubscribe;
      },
    };
    await mount(element);
    await element.load();
    observer.error('stream failed');
    observer.next([{ id: 99 }]);
    await vi.advanceTimersByTimeAsync(20);
    expect(element.loadState).toBe('error');
    expect(element.getItemByKey(99)).toBeUndefined();
    element.data = [];
    expect(unsubscribe).toHaveBeenCalledTimes(2);
  });

  it('DATA-A01-F11 aborts superseded requests, discards stale data and silently restores prior state', async () => {
    const element = view();
    element.autoLoad = false;
    const requests: ReturnType<typeof deferred>[] = [];
    const signals: AbortSignal[] = [];
    element.data = ({ signal }) => {
      signals.push(signal);
      const pending = deferred();
      requests.push(pending);
      return pending.promise;
    };
    const cancelled = vi.fn();
    const errors = vi.fn();
    element.onRequestCancelled = cancelled;
    element.onError = errors;
    await mount(element);
    const first = element.load();
    const second = element.load();
    expect(signals[0]?.aborted).toBe(true);
    expect(cancelled).toHaveBeenCalledTimes(1);
    requests[1]!.resolve([{ id: 2 }]);
    await second;
    requests[0]!.resolve([{ id: 1 }]);
    await first;
    expect(element.items).toEqual([{ id: 2 }]);
    const refresh = element.refresh();
    element.cancel();
    await element.updateComplete;
    expect(element.loadState).toBe('loaded');
    expect(element.signal?.aborted).toBe(true);
    expect(
      element
        .shadowRoot!.querySelector('[role="grid"]')
        ?.getAttribute('aria-busy'),
    ).toBe('false');
    requests[2]!.reject('aborted');
    await refresh;
    expect(errors).not.toHaveBeenCalled();
    element.data = () => new Promise<WarDataViewItem[]>(() => undefined);
    element.data = undefined;
    element.data = () => new Promise<WarDataViewItem[]>(() => undefined);
    void element.load();
    element.cancel();
    expect(element.loadState).toBe('idle');
  });

  it('DATA-A01-F12 applies bounded backoff, retry predicates, Retry-After and cancellation', async () => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    const element = view();
    element.autoLoad = false;
    let calls = 0;
    element.data = () =>
      ++calls < 3
        ? Promise.reject(Object.assign(new Error('retry'), { status: 503 }))
        : Promise.resolve([{ id: 1 }]);
    element.retryPolicy = {
      maxAttempts: 3,
      backoff: 'exponential',
      baseDelay: 100,
      jitter: 0.2,
    };
    const retry = vi.fn();
    const errors = vi.fn();
    element.onRetry = retry;
    element.onError = errors;
    await mount(element);
    const loading = element.load();
    await vi.advanceTimersByTimeAsync(0);
    expect(content(element)).toContain('Retrying, attempt 2 of 3');
    expect(retry.mock.calls[0]?.[0]).toMatchObject({ attempt: 2, delay: 100 });
    await vi.advanceTimersByTimeAsync(100);
    expect(retry.mock.calls[1]?.[0]).toMatchObject({ attempt: 3, delay: 200 });
    await vi.advanceTimersByTimeAsync(200);
    await loading;
    expect(element.loadState).toBe('loaded');
    expect(errors).toHaveBeenCalledTimes(2);
    element.retryPolicy = { maxAttempts: 3, shouldRetry: () => false };
    calls = 0;
    await element.load();
    expect(calls).toBe(1);
    expect(element.loadState).toBe('error');
    element.data = () => {
      calls++;
      return Promise.reject(
        Object.assign(new Error('rate limited'), {
          status: 429,
          headers: new Headers({ 'Retry-After': '2' }),
        }),
      );
    };
    element.retryPolicy = { maxAttempts: 3, backoff: 'fixed', baseDelay: 100 };
    const pending = element.load();
    await vi.advanceTimersByTimeAsync(0);
    expect(retry.mock.lastCall?.[0]).toMatchObject({ delay: 2000 });
    element.cancel();
    const before = calls;
    await vi.advanceTimersByTimeAsync(5000);
    await pending;
    expect(calls).toBe(before);
    expect(element.loadState).not.toBe('error');
    element.retryPolicy = { maxAttempts: 0 };
    await element.load();
    expect(calls).toBe(before + 1);
    for (const [random, backoff, delay] of [
      [0, 'fixed', 80],
      [1, 'fixed', 120],
      [1, 'none', 0],
    ] as const) {
      vi.mocked(Math.random).mockReturnValue(random);
      element.data = () => Promise.reject(new Error('temporary'));
      element.retryPolicy = {
        maxAttempts: 2,
        baseDelay: 100,
        backoff,
        jitter: 0.2,
      };
      const attempt = element.load();
      await vi.advanceTimersByTimeAsync(0);
      expect(retry.mock.lastCall?.[0]).toMatchObject({ attempt: 2, delay });
      element.cancel();
      await attempt;
    }
  });
});
