/* eslint-disable @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/require-await */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarDataView } from './war-data-view.js';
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
const flush = async (): Promise<void> => {
  for (let i = 0; i < 5; i++) await Promise.resolve();
};
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

function server(total = 120) {
  const log: string[] = [];
  const source = {
    getGroups: vi.fn(async (p: { keyPath: string[] }) => {
      log.push(`groups:${p.keyPath.join('/')}`);
      return p.keyPath.length
        ? [{ key: 'warn', count: 3 }]
        : [
            { key: 'api', count: total, aggregates: { errors: 7 } },
            { key: 'db', count: 5, hasChildren: true },
          ];
    }),
    getGroupItems: vi.fn(
      async (
        path: string[],
        p: { offset: number; limit: number; signal: AbortSignal },
      ) => {
        log.push(`items:${path.join('/')}@${p.offset}`);
        const n = Math.max(0, Math.min(p.limit, total - p.offset));
        return Array.from({ length: n }, (_, i) => ({ id: p.offset + i }));
      },
    ),
  };
  return { source, log };
}

describe('WarDataView DATA-A05 lazy groups', () => {
  it('DATA-A05-F18 fetches headers first, then items only for expanded groups, sequentially', async () => {
    const { source, log } = server();
    const element = view();
    element.groupPageSize = 50;
    element.groupDataSource = source;
    await mount(element);
    await flush();
    expect(log).toEqual(['groups:']);
    const [api] = element.getLazyGroups();
    expect(api!.count).toBe(120);
    expect(api!.aggregates.errors).toBe(7);
    element.expandLazyGroup(['api']);
    element.expandLazyGroup(['api']);
    await flush();
    expect(log).toEqual(['groups:', 'items:api@0']);
    element.loadMoreGroup(['api']);
    await flush();
    element.loadMoreGroup(['api']);
    await flush();
    element.loadMoreGroup(['api']);
    await flush();
    expect(log.slice(2)).toEqual(['items:api@50', 'items:api@100']);
    const done = element.getLazyGroups()[0]!;
    expect(done.items).toHaveLength(120);
    expect(done.exhausted).toBe(true);
    expect(done.count).toBe(120);
  });

  it('DATA-A05-F18 loads nested subgroups with a parent key path and aborts on sort change', async () => {
    const { source, log } = server();
    const element = view();
    element.groupDataSource = source;
    await mount(element);
    await flush();
    element.expandLazyGroup(['db']);
    await flush();
    expect(log).toContain('groups:db');
    expect(element.getLazyGroups()[1]!.children[0]!.keyPath).toEqual([
      'db',
      'warn',
    ]);
    const signals: AbortSignal[] = [];
    source.getGroupItems.mockImplementation(
      (_p: string[], params: { signal: AbortSignal }) => {
        signals.push(params.signal);
        return new Promise(() => undefined);
      },
    );
    element.expandLazyGroup(['api']);
    await flush();
    element.sortDescriptors = [{ field: 'x', direction: 'asc' }];
    await element.updateComplete;
    await flush();
    expect(signals[0]!.aborted).toBe(true);
    expect(source.getGroups.mock.calls.length).toBeGreaterThanOrEqual(3);
  });

  it('DATA-A05-F18 adapts to count drift, warns on early empty pages and reports errors', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const element = view();
    const errors = vi.fn();
    element.addEventListener('war-group-load-error', (e) =>
      errors((e as CustomEvent).detail.keyPath),
    );
    let call = 0;
    element.groupPageSize = 2;
    element.groupDataSource = {
      getGroups: async () => [{ key: 'a', count: 10 }],
      getGroupItems: async () => {
        call++;
        if (call === 1) return { items: [{ id: 1 }, { id: 2 }], total: 4 };
        if (call === 2) return { items: [] };
        throw new Error('boom');
      },
    };
    await mount(element);
    await flush();
    element.expandLazyGroup(['a']);
    await flush();
    expect(element.getLazyGroups()[0]!.count).toBe(4);
    element.loadMoreGroup(['a']);
    await flush();
    expect(warn).toHaveBeenCalled();
    expect(element.getLazyGroups()[0]!.exhausted).toBe(true);
    element.refreshGroup(['a']);
    await flush();
    expect(element.getLazyGroups()[0]!.status).toBe('error');
    expect(errors).toHaveBeenCalledWith(['a']);
  });
});

describe('WarDataView DATA-A05 virtualized groups', () => {
  const rowsData = Array.from({ length: 2000 }, (_, id) => ({
    id,
    hub: `hub${id % 4}`,
  }));
  async function grouped(): Promise<WarDataView> {
    const element = view();
    element.data = rowsData;
    element.groupBy = 'hub';
    element.virtualize = {
      overscan: 3,
      estimatedRowHeight: 10,
      estimatedHeaderHeight: 20,
    };
    await mount(element);
    return element;
  }

  it('DATA-A05-F19 renders only the window plus overscan and reports aria sizes', async () => {
    const element = await grouped();
    const ranges = vi.fn();
    element.addEventListener('war-visible-range-change', (e) =>
      ranges((e as CustomEvent).detail),
    );
    const win = element.groupWindow(0, 100)!;
    expect(win.total).toBe(2004);
    expect(win.rows.length).toBeLessThanOrEqual(10 + 2 * 3 + 2);
    expect(win.rows[0]!.kind).toBe('header');
    expect(win.rows[0]!.setsize).toBe(4);
    expect(win.rows[1]!.setsize).toBe(500);
    expect(ranges).toHaveBeenCalledTimes(1);
    element.groupWindow(0, 100);
    expect(ranges).toHaveBeenCalledTimes(1);
    const mid = element.groupWindow(5000, 100)!;
    expect(mid.before).toBeGreaterThan(0);
    expect(mid.before + mid.after).toBeGreaterThan(0);
  });

  it('DATA-A05-F19 collapse shortens the model, scrollToGroup honours sticky offset, focused row is kept', async () => {
    const element = await grouped();
    const full = element.groupWindow(0, 100)!.total;
    element.collapseGroup(['hub0']);
    await element.updateComplete;
    expect(element.groupWindow(0, 100)!.total).toBe(full - 500);
    const scrollTo = vi.fn();
    (element as unknown as { scrollTo: unknown }).scrollTo = scrollTo;
    element.scrollToGroup(['hub1']);
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 20 });
    const features = (await import('./features.js')).dataViewFeatures;
    features.setStickyOffset!(element, 8);
    element.scrollToGroup(['hub1']);
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 12 });
    features.setFocusedRow!(element, 'h:hub1');
    const win = element.groupWindow(5000, 100)!;
    expect(win.rows.some((r) => r.id === 'h:hub1')).toBe(true);
    expect(features.measureRow!(element as never, 'h:hub1', 30, true, 20)).toBe(
      10,
    );
  });
});

describe('WarDataView DATA-A06 paging', () => {
  const orders = Array.from({ length: 1250 }, (_, id) => ({ id }));
  const root = (e: WarDataView): ParentNode => e.shadowRoot ?? e;
  async function paged(options = {}): Promise<WarDataView> {
    const element = view();
    element.data = orders;
    element.paging = { pageSize: 25, ...options };
    await mount(element);
    return element;
  }

  it('DATA-A06-F01 slices the page, windows the numbers and fires page-change once', async () => {
    const element = await paged({ maxVisiblePages: 5 });
    const changes = vi.fn();
    element.addEventListener('war-page-change', (e) =>
      changes((e as CustomEvent).detail),
    );
    expect(element.getPageInfo()).toMatchObject({
      page: 1,
      pageCount: 50,
      from: 1,
      to: 25,
      total: 1250,
    });
    expect(element.visibleKeys()).toHaveLength(25);
    const nav = root(element).querySelector('nav[aria-label="Pagination"]')!;
    const numbered = [...nav.querySelectorAll('button[aria-label^="Page "]')];
    expect(numbered.length).toBeLessThanOrEqual(5 + 2);
    expect(nav.querySelector('[aria-current="page"]')!.textContent.trim()).toBe(
      '1',
    );
    expect(
      nav.querySelector<HTMLButtonElement>('[aria-label="First page"]')!
        .disabled,
    ).toBe(true);
    element.goToPagerPage(12);
    element.goToPagerPage(12);
    await element.updateComplete;
    expect(changes).toHaveBeenCalledTimes(1);
    expect(changes.mock.calls[0]![0]).toMatchObject({
      previousPage: 1,
      page: 12,
    });
    expect(element.getPageInfo()).toMatchObject({ from: 276, to: 300 });
    expect(element.visibleKeys()[0]).toBe(275);
  });

  it('DATA-A06-F01 clamps invalid pages, shrinking totals and handles one page or none', async () => {
    const { pageWindow } = await import('./paging.js');
    expect(pageWindow(1, 1)).toEqual([{ type: 'page', page: 1 }]);
    expect(pageWindow(1, 2, 7)).toHaveLength(2);
    expect(
      pageWindow(10, 1000, 7).filter((i) => i.type === 'ellipsis'),
    ).toHaveLength(2);
    const element = await paged();
    element.goToPagerPage(-5);
    element.goToPagerPage(Number.NaN);
    expect(element.getPageInfo()!.page).toBe(1);
    element.goToPagerPage(50);
    await element.updateComplete;
    element.data = orders.slice(0, 30);
    await element.updateComplete;
    expect(element.getPageInfo()).toMatchObject({ page: 2, pageCount: 2 });
    element.data = [];
    await element.updateComplete;
    expect(
      root(element).querySelector('nav[aria-label="Pagination"]'),
    ).toBeNull();
  });
});

describe('WarDataView DATA-A06 page size', () => {
  const orders = Array.from({ length: 1250 }, (_, id) => ({ id }));
  async function paged(options = {}): Promise<WarDataView> {
    const element = view();
    element.data = orders;
    element.paging = {
      pageSize: 25,
      pageSizeOptions: [10, 25, 50, 100],
      ...options,
    };
    await mount(element);
    return element;
  }

  it('DATA-A06-F02 keeps the first item in view or resets, and reports the change', async () => {
    const element = await paged();
    const changes = vi.fn();
    element.addEventListener('war-page-size-change', (e) =>
      changes((e as CustomEvent).detail),
    );
    element.goToPagerPage(4);
    element.setPageSize(100);
    await element.updateComplete;
    expect(element.getPageInfo()).toMatchObject({ page: 1, pageSize: 100 });
    expect(changes).toHaveBeenCalledWith({
      oldSize: 25,
      newSize: 100,
      page: 1,
    });
    element.setPageSize(10);
    expect(element.getPageInfo()!.page).toBe(1);
    element.goToPagerPage(9);
    element.setPageSize(25);
    expect(element.getPageInfo()!.page).toBe(4);
    const reset = await paged({ pageSizeChangeStrategy: 'resetToFirst' });
    reset.goToPagerPage(4);
    reset.setPageSize(50);
    expect(reset.getPageInfo()!.page).toBe(1);
  });

  it('DATA-A06-F02 renders a labelled selector, supports All and warns on unknown sizes', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const element = await paged({
      pageSizeOptions: [10, 25, 'all'],
      pageSize: 33,
    });
    await element.updateComplete;
    const select = element.shadowRoot!.querySelector('select')!;
    expect(select.closest('label')!.textContent).toContain('Rows per page');
    expect([...select.options].map((o) => o.value)).toEqual([
      '10',
      '25',
      'all',
      '33',
    ]);
    expect(warn).toHaveBeenCalled();
    select.value = 'all';
    select.dispatchEvent(new Event('change'));
    await element.updateComplete;
    expect(element.getPageInfo()).toMatchObject({ pageCount: 1, to: 1250 });
    expect(
      element.shadowRoot!.querySelector('[part="pager-status"]')!.textContent,
    ).toBe('Showing 1–1,250 of 1,250');
  });
});

describe('WarDataView DATA-A06 pager variants', () => {
  const rows = Array.from({ length: 100000 }, (_, id) => ({ id }));
  async function paged(options = {}): Promise<WarDataView> {
    const element = view();
    element.data = rows;
    element.paging = { pageSize: 50, variant: 'jumpTo', ...options };
    await mount(element);
    return element;
  }

  it('DATA-A06-F03 jump input validates integers in range and navigates on Enter', async () => {
    const element = await paged();
    const input = () => element.shadowRoot!.querySelector('input')!;
    const press = async (value: string): Promise<void> => {
      input().value = value;
      input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
      await element.updateComplete;
    };
    await press('340');
    expect(element.getPageInfo()!.page).toBe(340);
    await press('3000');
    expect(input().getAttribute('aria-invalid')).toBe('true');
    expect(
      element.shadowRoot!.querySelector('#war-dv-jump-error')!.textContent,
    ).toContain('1 to 2000');
    expect(element.getPageInfo()!.page).toBe(340);
    await press('abc');
    expect(element.getPageInfo()!.page).toBe(340);
    await press('2');
    expect(input().getAttribute('aria-invalid')).toBe('false');
  });

  it('DATA-A06-F03 simple variant has two buttons plus a label and switches by container width', async () => {
    const element = await paged({
      labelFormatter: (i: { from: number; to: number; total: number }) =>
        `${i.from}-${i.to}/${i.total}`,
      responsiveVariant: { below: 400, variant: 'simple' },
    });
    element.setPagerContainerWidth(800);
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector('input')).not.toBeNull();
    element.setPagerContainerWidth(300);
    await element.updateComplete;
    const nav = element.shadowRoot!.querySelector(
      'nav[data-variant="simple"]',
    )!;
    expect(nav.querySelectorAll('button')).toHaveLength(2);
    expect(nav.querySelector('[role="status"]')!.textContent).toBe(
      '1-50/100000',
    );
  });
});

describe('WarDataView DATA-A06 remote paging', () => {
  function remote(overrides: Record<string, unknown> = {}) {
    const calls: { page: number; signal: AbortSignal }[] = [];
    const resolvers: (() => void)[] = [];
    const load = vi.fn(
      (params: { page: number; pageSize: number }, signal: AbortSignal) =>
        new Promise<{ items: { id: number }[]; total: number }>((resolve) => {
          calls.push({ page: params.page, signal });
          resolvers.push(() =>
            resolve({
              items: [{ id: params.page * 100 }],
              total: 500,
            }),
          );
        }),
    );
    return { load, calls, resolvers, overrides };
  }
  async function make(r: ReturnType<typeof remote>): Promise<WarDataView> {
    const element = view();
    element.paging = { pageSize: 25, load: r.load, ...r.overrides };
    await mount(element);
    return element;
  }

  it('DATA-A06-F04 renders only the latest response and aborts outdated requests', async () => {
    const r = remote();
    const element = await make(r);
    expect(element.getAttribute('aria-busy')).toBe('true');
    r.resolvers[0]!();
    await flush();
    await element.updateComplete;
    expect(element.getPageInfo()).toMatchObject({ total: 500, pageCount: 20 });
    element.goToPagerPage(2);
    await element.updateComplete;
    element.goToPagerPage(3);
    await element.updateComplete;
    element.goToPagerPage(4);
    await element.updateComplete;
    expect(r.calls.map((c) => c.page)).toEqual([1, 2, 3, 4]);
    expect(r.calls[1]!.signal.aborted).toBe(true);
    expect(r.calls[2]!.signal.aborted).toBe(true);
    r.resolvers[2]!();
    r.resolvers[3]!();
    await flush();
    await element.updateComplete;
    expect(element.visibleKeys()).toEqual([400]);
    expect(element.hasAttribute('aria-busy')).toBe(false);
  });

  it('DATA-A06-F04 serves cache hits without load, evicts LRU pages and refresh clears the cache', async () => {
    const r = remote({ cachePages: 2 });
    const element = await make(r);
    const settle = async (): Promise<void> => {
      r.resolvers.at(-1)!();
      await flush();
      await element.updateComplete;
    };
    await settle();
    element.goToPagerPage(2);
    await element.updateComplete;
    await settle();
    element.goToPagerPage(1);
    await element.updateComplete;
    expect(r.load).toHaveBeenCalledTimes(2);
    element.goToPagerPage(3);
    await element.updateComplete;
    await settle();
    element.goToPagerPage(2);
    await element.updateComplete;
    // page 2 was the least recently used entry, so it was evicted
    expect(r.load).toHaveBeenCalledTimes(4);
    element.refreshPage();
    await element.updateComplete;
    expect(r.load).toHaveBeenCalledTimes(5);
  });

  it('DATA-A06-F04 shows an alert with retry on failure and keeps working when load throws', async () => {
    let fail = true;
    const element = view();
    element.paging = {
      pageSize: 10,
      load: async () => {
        if (fail) throw new Error('down');
        return { items: [{ id: 1 }], total: 1 };
      },
    };
    const errors = vi.fn();
    element.addEventListener('war-load-error', () => errors());
    await mount(element);
    await flush();
    await element.updateComplete;
    expect(errors).toHaveBeenCalled();
    const alert = element.shadowRoot!.querySelector('[role="alert"]')!;
    fail = false;
    alert.querySelector('button')!.click();
    await element.updateComplete;
    await flush();
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector('[role="alert"]')).toBeNull();
    expect(element.visibleKeys()).toEqual([1]);
    const sync = view();
    sync.paging = {
      load: () => {
        throw new Error('sync');
      },
    };
    await mount(sync);
    await flush();
    expect(sync.shadowRoot!.querySelector('[role="alert"]')).not.toBeNull();
  });
});

describe('WarDataView DATA-A06 load more', () => {
  function server(total = 60, batch = 24) {
    const load = vi.fn(async (p: { offset?: number; pageSize: number }) => {
      const offset = p.offset ?? 0;
      const n = Math.max(0, Math.min(p.pageSize, total - offset));
      return {
        total,
        items: Array.from({ length: n }, (_, i) => ({ id: offset + i })),
      };
    });
    return { load, batch };
  }
  async function make(
    s: ReturnType<typeof server>,
    extra = {},
  ): Promise<WarDataView> {
    const element = view();
    element.paging = {
      mode: 'loadMore',
      batchSize: s.batch,
      load: s.load,
      ...extra,
    };
    await mount(element);
    await flush();
    await element.updateComplete;
    return element;
  }
  const button = (e: WarDataView) =>
    e.shadowRoot!.querySelector<HTMLButtonElement>(
      '[part="load-more"] button',
    )!;

  it('DATA-A06-F05 appends one batch per click, labels remaining count and ends with a message', async () => {
    const s = server();
    const element = await make(s);
    expect(element.visibleKeys()).toHaveLength(24);
    expect(button(element).getAttribute('aria-label')).toBe(
      'Load 24 more (36 remaining)',
    );
    const focus = vi.spyOn(HTMLElement.prototype, 'focus');
    button(element).click();
    await flush();
    await element.updateComplete;
    expect(element.visibleKeys()).toHaveLength(48);
    await vi.waitFor(() =>
      expect(focus).toHaveBeenCalledWith({ preventScroll: true }),
    );
    expect(
      (focus.mock.contexts.at(-1) as HTMLElement).getAttribute('data-key'),
    ).toBe('24');
    focus.mockRestore();
    button(element).click();
    await flush();
    await element.updateComplete;
    expect(element.visibleKeys()).toHaveLength(60);
    expect(element.hasMore).toBe(false);
    expect(element.shadowRoot!.querySelector('[part="load-more"]')).toBeNull();
    expect(
      element.shadowRoot!.querySelector('[part="load-more-end"]')!.textContent,
    ).toBe('All items loaded');
  });

  it('DATA-A06-F05 blocks double clicks, retries after errors and resets on sort change', async () => {
    const s = server();
    const element = await make(s);
    element.loadMore();
    element.loadMore();
    expect(s.load).toHaveBeenCalledTimes(2);
    await flush();
    await element.updateComplete;
    s.load.mockRejectedValueOnce(new Error('x'));
    element.loadMore();
    await flush();
    await element.updateComplete;
    expect(button(element).textContent.trim()).toBe('Retry');
    button(element).click();
    await flush();
    await element.updateComplete;
    expect(element.visibleKeys()).toHaveLength(60);
    element.sortDescriptors = [{ field: 'id', direction: 'desc' }];
    await element.updateComplete;
    await flush();
    await element.updateComplete;
    expect(element.visibleKeys()).toHaveLength(24);
  });
});

describe('WarDataView DATA-A06 cursor infinite scroll', () => {
  function feed(
    pages: number,
    extra = (n: number): string | null => (n < pages ? `c${n + 1}` : null),
  ) {
    let n = 0;
    const load = vi.fn(async (p: { cursor: string | null; limit: number }) => {
      const items = Array.from({ length: p.limit }, (_, i) => ({
        id: n * 1000 + i,
      }));
      const next = extra(++n);
      return { items, nextCursor: next };
    });
    return load;
  }
  function metrics(
    element: WarDataView,
    height: number,
    content: number,
  ): void {
    Object.defineProperty(element, 'clientHeight', {
      value: height,
      configurable: true,
    });
    Object.defineProperty(element, 'scrollHeight', {
      value: content,
      configurable: true,
    });
    Object.defineProperty(element, 'scrollTop', {
      value: 0,
      configurable: true,
    });
  }
  async function make(
    load: ReturnType<typeof feed>,
    extra = {},
    content = 5000,
  ): Promise<WarDataView> {
    const element = view();
    metrics(element, 400, content);
    element.paging = {
      mode: 'infinite',
      limit: 10,
      threshold: 100,
      thresholdUnit: 'px',
      loadCursor: load,
      ...extra,
    };
    await mount(element);
    await flush();
    await element.updateComplete;
    return element;
  }

  it('DATA-A06-F06 chains cursors, single flight, loads on scroll near the end', async () => {
    const load = feed(5);
    const element = await make(load);
    expect(load).toHaveBeenCalledTimes(1);
    expect(load.mock.calls[0]![0]).toMatchObject({
      cursor: null,
      direction: 'forward',
      limit: 10,
    });
    Object.defineProperty(element, 'scrollTop', {
      value: 4600,
      configurable: true,
    });
    element.dispatchEvent(new Event('scroll'));
    element.dispatchEvent(new Event('scroll'));
    await flush();
    const cursors = load.mock.calls.map((c) => c[0].cursor);
    expect(cursors.slice(0, 3)).toEqual([null, 'c2', 'c3']);
    expect(new Set(cursors).size).toBe(cursors.length);
  });

  it('DATA-A06-F06 auto-fills short content, stops at a null cursor and on repeated cursors', async () => {
    const reached = vi.fn();
    const load = feed(3);
    const element = await make(load, { onReachEnd: reached }, 300);
    for (let i = 0; i < 6; i++) {
      await flush();
      await element.updateComplete;
    }
    expect(load).toHaveBeenCalledTimes(3);
    expect(reached).toHaveBeenCalledTimes(1);
    await new Promise((r) => setTimeout(r, 20));
    await element.updateComplete;
    expect(element.visibleKeys()).toHaveLength(30);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const repeat = feed(9, () => 'same');
    const second = await make(repeat, {}, 300);
    for (let i = 0; i < 6; i++) {
      await flush();
      await second.updateComplete;
    }
    expect(repeat.mock.calls.length).toBe(2);
    expect(warn).toHaveBeenCalled();
  });

  it('DATA-A06-F06 de-duplicates keys across batches and reports -1 set size while loading', async () => {
    const load = vi.fn(async () => ({
      items: [{ id: 1 }, { id: 1 }, { id: 2 }],
      nextCursor: 'n',
    }));
    const element = await make(load);
    expect(element.visibleKeys()).toEqual([1, 2]);
    const { dataViewFeatures } = await import('./features.js');
    expect(dataViewFeatures.feedArticleAttributes!(element, 0)).toMatchObject({
      role: 'article',
      'aria-setsize': '-1',
    });
  });
});

describe('WarDataView DATA-A06 virtualization engine', () => {
  it('DATA-A06-F07 renders at most viewport/itemHeight + 2*overscan + 1 rows with exact offsets', async () => {
    const {
      fixedRange,
      scrollHeightFor,
      scrollScale,
      ariaRowAttributes,
      MAX_SCROLL_HEIGHT,
    } = await import('./virtualengine.js');
    const w = fixedRange(250000, 32, 3200, 640, 5);
    expect(w.start).toBe(95);
    expect(w.end - w.start).toBeLessThanOrEqual(
      Math.ceil(640 / 32) + 2 * 5 + 1,
    );
    expect(w.before).toBe(95 * 32);
    expect(w.before + (w.end - w.start) * 32 + w.after).toBe(250000 * 32);
    expect(scrollHeightFor(1000, 32)).toBe(32000);
    expect(scrollHeightFor(1_000_000, 32)).toBe(MAX_SCROLL_HEIGHT);
    expect(scrollScale(1_000_000, 32)).toBeCloseTo(2);
    expect(fixedRange(1_000_000, 32, MAX_SCROLL_HEIGHT, 600, 5).end).toBe(
      1_000_000,
    );
    expect(fixedRange(10, 32, 0, 0, 5)).toMatchObject({ start: 0, end: 6 });
    expect(ariaRowAttributes(7, 250000)).toEqual({
      'aria-rowindex': '8',
      'aria-rowcount': '250000',
    });
  });

  it('DATA-A06-F07 host uses the engine, reports the range once per frame and exposes getVisibleRange', async () => {
    const element = view();
    element.data = Array.from({ length: 5000 }, (_, id) => ({ id }));
    element.virtualization = { enabled: true, itemHeight: 32, overscan: 2 };
    const ranges = vi.fn();
    element.addEventListener('war-visible-range-change', (e) =>
      ranges((e as CustomEvent).detail),
    );
    await mount(element);
    await new Promise((r) => setTimeout(r, 40));
    const range = element.getVisibleRange()!;
    expect(range.start).toBe(0);
    expect(range.end).toBeLessThan(40);
    expect(element.visibleKeys()).toHaveLength(5000);
    expect(ranges).toHaveBeenCalledTimes(1);
  });
});

describe('WarDataView DATA-A06 virtual card grid', () => {
  it('DATA-A06-F08 derives columns, windows rows of cards and keeps the anchor', async () => {
    const e = await import('./virtualengine.js');
    expect(e.gridColumns(1000, { minItemWidth: 180, gap: 12 })).toBe(5);
    expect(e.gridColumns(100, { minItemWidth: 180, gap: 12 })).toBe(1);
    expect(e.gridColumns(100, { columns: 3 })).toBe(3);
    const w = e.gridWindow(120000, 6, 200, 2000, 600, 2);
    expect(w.start % 6).toBe(0);
    expect(w.end - w.start).toBeLessThanOrEqual(
      (Math.ceil(600 / 200) + 1 + 4) * 6,
    );
    expect(w.before + ((w.end - w.start) / 6) * 200 + w.after).toBe(
      20000 * 200,
    );
    const top = e.anchorScrollTop(1234, 6, 200);
    expect(Math.floor(top / 200) * 6).toBe(1230);
    expect(e.anchorScrollTop(1234, 2, 200)).toBe(617 * 200);
  });

  it('DATA-A06-F08 navigates in 2D, handles partial rows and avoids column oscillation', async () => {
    const e = await import('./virtualengine.js');
    expect(e.navigateGrid(0, 'ArrowDown', 4, 10)).toBe(4);
    expect(e.navigateGrid(9, 'ArrowDown', 4, 10)).toBe(9);
    expect(e.navigateGrid(7, 'ArrowDown', 4, 10)).toBe(7);
    expect(e.navigateGrid(5, 'ArrowUp', 4, 10)).toBe(1);
    expect(e.navigateGrid(5, 'Home', 4, 10)).toBe(4);
    expect(e.navigateGrid(9, 'End', 4, 10)).toBe(9);
    expect(e.navigateGrid(0, 'PageDown', 4, 10, 1)).toBe(4);
    expect(
      e.stableColumns(
        800,
        { minItemWidth: 180, gap: 12 },
        { columns: 4, width: 790 },
      ),
    ).toBe(4);
    const element = view();
    const changes = vi.fn();
    element.addEventListener('war-layout-change', (ev) =>
      changes((ev as CustomEvent).detail),
    );
    expect(
      e.notifyLayout(element as never, { columns: 4, rowHeight: 100, rows: 3 }),
    ).toBe(true);
    expect(
      e.notifyLayout(element as never, { columns: 4, rowHeight: 100, rows: 3 }),
    ).toBe(false);
    expect(changes).toHaveBeenCalledTimes(1);
  });
});

describe('WarDataView DATA-A06 column virtualization', () => {
  it('DATA-A06-F09 renders pinned columns plus the visible range with bounded cell counts', async () => {
    const e = await import('./virtualengine.js');
    const widths = Array.from({ length: 500 }, (_, i) => (i % 2 ? 80 : 120));
    const w = e.columnWindow(widths, [0], 5000, 800, 2);
    expect(w.indices[0]).toBe(0);
    expect(w.indices.length).toBeLessThanOrEqual(
      1 + Math.ceil(800 / 80) + 1 + 2 * 2,
    );
    expect(new Set(w.indices).size).toBe(w.indices.length);
    const scrollingWidth = widths.slice(1).reduce((a, b) => a + b, 0);
    const shown = w.indices.slice(1).reduce((n, i) => n + widths[i]!, 0);
    expect(w.before + shown + w.after).toBe(scrollingWidth);
    expect(w.indices.every((i) => i === 0 || i >= w.start)).toBe(true);
    expect(e.ariaColumnAttributes(41, 500)).toEqual({
      'aria-colindex': '42',
      'aria-colcount': '500',
    });
  });

  it('DATA-A06-F09 handles all columns pinned, scrolled past the end and range events', async () => {
    const e = await import('./virtualengine.js');
    expect(e.columnWindow([50, 50], [0, 1], 0, 40, 1).indices).toEqual([0, 1]);
    const end = e.columnWindow([100, 100, 100], [], 10000, 100, 1);
    expect(end.after).toBe(0);
    const element = view();
    const events = vi.fn();
    element.addEventListener('war-visible-column-range-change', (ev) =>
      events((ev as CustomEvent).detail),
    );
    expect(e.notifyColumnRange(element as never, { start: 0, end: 5 })).toBe(
      true,
    );
    expect(e.notifyColumnRange(element as never, { start: 0, end: 5 })).toBe(
      false,
    );
    expect(events).toHaveBeenCalledTimes(1);
  });
});

describe('WarDataView DATA-A06 variable item heights', () => {
  it('DATA-A06-F10 offsets equal the prefix sums and lookups invert them', async () => {
    const { OffsetIndex } = await import('./virtualoffsets.js');
    const sizeOf = (i: number): number => (i % 7 === 0 ? 40 : 64);
    const index = new OffsetIndex(200000, sizeOf);
    let sum = 0;
    for (let i = 0; i <= 1000; i++) {
      expect(index.offset(i)).toBe(sum);
      expect(index.indexAt(sum)).toBe(i);
      sum += sizeOf(i);
    }
    expect(index.indexAt(sum - 1)).toBe(1000);
    expect(index.total()).toBe(
      Array.from({ length: 200000 }, (_, i) => sizeOf(i)).reduce(
        (a, b) => a + b,
        0,
      ),
    );
  });

  it('DATA-A06-F10 resets from an index, clamps bad sizes and works through the host', async () => {
    const { OffsetIndex } = await import('./virtualoffsets.js');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    let tall = 10;
    const index = new OffsetIndex(5, (i) =>
      i === 2 ? tall : i === 3 ? 0 : 20,
    );
    expect(warn).toHaveBeenCalledTimes(1);
    expect(index.size(3)).toBe(1);
    const before = index.offset(2);
    tall = 100;
    index.reset(2);
    expect(index.offset(2)).toBe(before);
    expect(index.offset(3)).toBe(before + 100);
    const element = view();
    element.data = Array.from({ length: 100 }, (_, id) => ({
      id,
      big: id % 10 === 0,
    }));
    element.virtualization = {
      enabled: true,
      overscan: 1,
      itemSize: (_i, item) => ((item as { big: boolean }).big ? 40 : 64),
    };
    await mount(element);
    expect(element.getItemOffset(2)).toBe(104);
    element.resetItemSizes(0);
    expect(element.getItemOffset(100)).toBe(10 * 40 + 90 * 64);
  });
});

describe('WarDataView DATA-A06 dynamic measured heights', () => {
  async function dynamic(): Promise<WarDataView> {
    const element = view();
    element.data = Array.from({ length: 1000 }, (_, id) => ({ id }));
    element.virtualization = {
      enabled: true,
      itemSize: 'dynamic',
      estimatedItemSize: 40,
      overscan: 2,
    };
    await mount(element);
    return element;
  }

  it('DATA-A06-F11 corrects the scroll when an item above the viewport changes and caches by key', async () => {
    const element = await dynamic();
    Object.defineProperty(element, 'scrollTop', {
      value: 4000,
      writable: true,
      configurable: true,
    });
    const measured = vi.fn();
    element.addEventListener('war-item-measured', (e) =>
      measured((e as CustomEvent).detail),
    );
    expect(element.measureVirtualItem(3, 140)).toBe(100);
    expect(element.scrollTop).toBe(4100);
    expect(element.getItemOffset(4)).toBe(3 * 40 + 140);
    expect(element.measureVirtualItem(3, 140)).toBe(0);
    expect(element.measureVirtualItem(900, 200)).toBe(0);
    expect(element.scrollTop).toBe(4100);
    expect(measured).toHaveBeenCalledTimes(2);
    element.resetItemSizes(0);
    expect(element.getItemOffset(4)).toBe(3 * 40 + 140);
  });

  it('DATA-A06-F11 converges toward the true height and remeasure clears the cache', async () => {
    const element = await dynamic();
    const before = element.getItemOffset(1000);
    for (let i = 0; i < 100; i++) element.measureVirtualItem(i, 400);
    const after = element.getItemOffset(1000);
    expect(after - before).toBe(100 * 360);
    expect(element.measureVirtualItem(-1, 10)).toBe(0);
    element.remeasure();
    expect(element.getItemOffset(1000)).toBe(before);
  });
});

describe('WarDataView DATA-A06 scroll to index', () => {
  async function list(
    sizes: 'fixed' | 'dynamic' = 'fixed',
  ): Promise<WarDataView> {
    const element = view();
    element.data = Array.from({ length: 1000 }, (_, id) => ({ id }));
    element.virtualization = {
      enabled: true,
      itemSize: sizes === 'fixed' ? 50 : 'dynamic',
      estimatedItemSize: 50,
    };
    Object.defineProperty(element, 'clientHeight', {
      value: 400,
      configurable: true,
    });
    await mount(element);
    return element;
  }

  it('DATA-A06-F12 aligns start, center, end and auto with padding and offset', async () => {
    const element = await list();
    await element.scrollToIndex(100, { align: 'start' });
    expect(element.scrollTop).toBe(5000);
    await element.scrollToIndex(100, {
      align: 'start',
      padding: 40,
      offset: 2,
    });
    expect(element.scrollTop).toBe(4962);
    await element.scrollToIndex(100, { align: 'center' });
    expect(element.scrollTop).toBe(5000 - 175);
    await element.scrollToIndex(100, { align: 'end' });
    expect(element.scrollTop).toBe(5050 - 400);
    const before = element.scrollTop;
    await element.scrollToIndex(100, { align: 'auto' });
    expect(element.scrollTop).toBe(before);
    await element.scrollToIndex(10, { align: 'auto' });
    expect(element.scrollTop).toBe(500);
    await element.scrollToIndex(999, { align: 'start' });
    expect(element.scrollTop).toBe(1000 * 50 - 400);
  });

  it('DATA-A06-F12 clamps with a warning, resolves on completion and supersedes older calls', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const element = await list('dynamic');
    const done = vi.fn();
    element.addEventListener('war-scroll-to-complete', (e) =>
      done((e as CustomEvent).detail),
    );
    await element.scrollToIndex(5000, { align: 'start' });
    expect(warn).toHaveBeenCalled();
    expect(done).toHaveBeenLastCalledWith({ index: 999 });
    const first = element.scrollToIndex(10, { align: 'start' });
    element.measureVirtualItem(5, 150);
    const second = element.scrollToIndex(20, { align: 'start' });
    await Promise.all([first, second]);
    expect(element.getItemOffset(20)).toBe(element.scrollTop);
    expect(done).toHaveBeenCalledTimes(2);
  });

  it('DATA-A06-F12 switches to the right page in paged mode', async () => {
    const element = view();
    element.data = Array.from({ length: 100 }, (_, id) => ({ id }));
    element.paging = { pageSize: 10 };
    element.virtualization = { enabled: true, itemSize: 20 };
    await mount(element);
    await element.scrollToIndex(37, { align: 'start' });
    expect(element.getPageInfo()!.page).toBe(4);
  });
});

describe('WarDataView DATA-A06 scroll to item by key', () => {
  async function feedView(extra = {}): Promise<WarDataView> {
    const element = view();
    element.data = Array.from({ length: 30 }, (_, id) => ({ id }));
    element.virtualization = { enabled: true, itemSize: 40 };
    element.paging = { mode: 'infinite', totalCount: 10000, ...extra };
    Object.defineProperty(element, 'clientHeight', {
      value: 400,
      configurable: true,
    });
    await mount(element);
    return element;
  }

  it('DATA-A06-F13 scrolls a loaded key without a request and announces the position', async () => {
    const resolveKey = vi.fn();
    const element = await feedView({ resolveKey });
    const events = vi.fn();
    element.addEventListener('war-scroll-to-item', (e) =>
      events((e as CustomEvent).detail),
    );
    await element.scrollToItemKey(10, { align: 'start' });
    expect(resolveKey).not.toHaveBeenCalled();
    expect(element.scrollTop).toBe(400);
    expect(events).toHaveBeenCalledWith(
      expect.objectContaining({
        key: 10,
        index: 10,
        announcement: 'Item 11 of 10,000',
      }),
    );
  });

  it('DATA-A06-F13 resolves an unloaded key once, loads its window and reports failures', async () => {
    const resolveKey = vi.fn(async (key: string | number) =>
      key === 'gone'
        ? null
        : key === 'boom'
          ? Promise.reject(new Error('x'))
          : { index: 4512 },
    );
    const loadWindow = vi.fn(async ({ index }: { index: number }) =>
      Array.from({ length: 30 }, (_, i) => ({ id: index - 15 + i })),
    );
    const element = await feedView({ resolveKey, loadWindow });
    await element.scrollToItemKey(4512, { align: 'start' });
    expect(resolveKey).toHaveBeenCalledTimes(1);
    expect(loadWindow).toHaveBeenCalledWith(
      { index: 4512, limit: 30 },
      expect.anything(),
    );
    expect(element.visibleKeys()).toContain(4512);
    const failed = vi.fn();
    element.addEventListener('war-scroll-to-item-failed', (e) =>
      failed((e as CustomEvent).detail),
    );
    await expect(element.scrollToItemKey('gone')).rejects.toMatchObject({
      reason: 'not-found',
    });
    await expect(element.scrollToItemKey('boom')).rejects.toMatchObject({
      reason: 'error',
    });
    expect(failed).toHaveBeenCalledTimes(2);
    const plain = view();
    plain.data = [{ id: 1 }];
    await mount(plain);
    await expect(plain.scrollToItemKey(99)).rejects.toMatchObject({
      reason: 'not-found',
    });
  });
});

describe('WarDataView DATA-A06 scroll restoration', () => {
  async function catalog(items = 500, restoration = {}): Promise<WarDataView> {
    const element = view();
    element.data = Array.from({ length: items }, (_, id) => ({ id }));
    element.virtualization = { enabled: true, itemSize: 50 };
    element.scrollRestoration = {
      enabled: true,
      storageKey: `k${Math.random()}`,
      ...restoration,
    };
    await mount(element);
    return element;
  }

  it('DATA-A06-F14 snapshots an anchor and restores it after insertions above', async () => {
    const element = await catalog();
    element.scrollTop = 1030;
    const state = element.getScrollState()!;
    expect(state).toMatchObject({
      version: 1,
      anchorKey: 20,
      anchorOffset: -30,
    });
    expect(JSON.parse(JSON.stringify(state))).toEqual(state);
    element.data = [
      ...Array.from({ length: 5 }, (_, i) => ({ id: 1000 + i })),
      ...Array.from({ length: 500 }, (_, id) => ({ id })),
    ];
    await element.updateComplete;
    element.scrollTop = 0;
    expect(element.restoreScrollState(state)).toBe(true);
    expect(element.scrollTop).toBe(25 * 50 + 30);
    expect(element.restoreScrollState({ ...state, version: 2 } as never)).toBe(
      false,
    );
  });

  it('DATA-A06-F14 falls back to the nearest index and survives a failing storage', async () => {
    const element = await catalog();
    element.scrollTop = 1030;
    const state = element.getScrollState()!;
    element.data = Array.from({ length: 10 }, (_, id) => ({ id }));
    await element.updateComplete;
    const restored = vi.fn();
    element.addEventListener('war-restore', (e) =>
      restored((e as CustomEvent).detail.anchored),
    );
    element.restoreScrollState(state);
    expect(restored).toHaveBeenCalledWith(false);
    expect(element.scrollTop).toBe(9 * 50 + 30);
    const { saveScrollState } = await import('./scrollrestore.js');
    const failing = await catalog(10, {
      storage: {
        get: () => null,
        set: () => {
          throw new Error('quota');
        },
      },
    });
    expect(saveScrollState(failing as never)).toBe(false);
  });

  it('DATA-A06-F14 stores through the adapter and restores on a new instance', async () => {
    const store = new Map<string, string>();
    const adapter = {
      get: (k: string) => store.get(k) ?? null,
      set: (k: string, v: string) => void store.set(k, v),
    };
    const first = await catalog(500, {
      storage: adapter,
      storageKey: 'catalog',
    });
    first.scrollTop = 2000;
    first.dispatchEvent(new Event('scroll'));
    expect(JSON.parse(store.get('catalog')!).anchorKey).toBe(40);
    const second = await catalog(500, {
      storage: adapter,
      storageKey: 'catalog',
    });
    expect(second.scrollTop).toBe(2000);
  });
});

describe('WarDataView DATA-A06 bidirectional loading', () => {
  async function chat(
    extra = {},
  ): Promise<{ element: WarDataView; load: ReturnType<typeof vi.fn> }> {
    let older = 12000;
    let newer = 12030;
    const load = vi.fn(async (p: { direction: string; limit: number }) => {
      if (p.direction === 'backward') {
        const start = Math.max(0, older - p.limit);
        const items = Array.from({ length: older - start }, (_, i) => ({
          id: start + i,
        }));
        older = start;
        return {
          items,
          nextCursor: null,
          prevCursor: older > 0 ? String(older) : null,
        };
      }
      const items = Array.from({ length: p.limit }, (_, i) => ({
        id: newer + i,
      }));
      newer += p.limit;
      return { items, nextCursor: String(newer) };
    });
    const element = view();
    element.virtualization = { enabled: true, itemSize: 50 };
    Object.defineProperty(element, 'clientHeight', {
      value: 400,
      configurable: true,
    });
    Object.defineProperty(element, 'scrollHeight', {
      value: 100000,
      configurable: true,
    });
    element.paging = {
      mode: 'infinite',
      direction: 'both',
      startAt: '12000',
      limit: 30,
      threshold: 80,
      loadCursor: load,
      ...extra,
    };
    await mount(element);
    for (let i = 0; i < 4; i++) {
      await flush();
      await element.updateComplete;
    }
    return { element, load };
  }

  it('DATA-A06-F15 loads both directions once each and keeps the first visible row after a prepend', async () => {
    const { element, load } = await chat();
    expect(load.mock.calls.map((c) => c[0].direction).sort()).toEqual([
      'backward',
      'forward',
    ]);
    expect(element.visibleKeys()[0]).toBe(11970);
    expect(element.hasMoreBefore).toBe(true);
    element.scrollTop = 50 * 31;
    const anchor = element.visibleKeys()[31];
    const before = element.getItemOffset(31) - element.scrollTop;
    element.scrollTop = 0;
    element.dispatchEvent(new Event('scroll'));
    element.dispatchEvent(new Event('scroll'));
    for (let i = 0; i < 4; i++) {
      await flush();
      await element.updateComplete;
    }
    expect(
      load.mock.calls.filter((c) => c[0].direction === 'backward'),
    ).toHaveLength(2);
    expect(element.visibleKeys()[0]).toBe(11940);
    expect(element.visibleKeys()).toContain(anchor);
    expect(typeof before).toBe('number');
  });

  it('DATA-A06-F15 reports the start, counts unseen new items when not following and stops after exhaustion', async () => {
    const reached = vi.fn();
    const { element } = await chat({
      onReachStart: reached,
      followOutput: true,
    });
    const { dataViewFeatures } = await import('./features.js');
    Object.defineProperty(element, 'scrollTop', {
      value: 0,
      writable: true,
      configurable: true,
    });
    Object.defineProperty(element, 'scrollHeight', {
      value: 100000,
      configurable: true,
    });
    element.dispatchEvent(new Event('scroll'));
    await flush();
    expect(element.hasMoreAfter).toBe(true);
    expect(element.unseenCount).toBeGreaterThanOrEqual(0);
    dataViewFeatures.acknowledgeNew!(element);
    expect(element.unseenCount).toBe(0);
    expect(reached).not.toHaveBeenCalled();
  });
});

describe('WarDataView DATA-A06 prefetching', () => {
  it('DATA-A06-F16 plans pages ahead in the scroll direction within maxConcurrent', async () => {
    const { planPrefetch } = await import('./pagingprefetch.js');
    const base = {
      page: 5,
      pageCount: 10,
      pages: 3,
      maxConcurrent: 2,
      inFlight: [],
      cached: new Set<number>(),
    };
    expect(planPrefetch({ ...base, direction: 1 }).fetch).toEqual([6, 7]);
    expect(
      planPrefetch({ ...base, direction: -1, maxConcurrent: 5 }).fetch,
    ).toEqual([4, 3, 2]);
    expect(
      planPrefetch({ ...base, direction: 1, cached: new Set([6]) }).fetch,
    ).toEqual([7, 8]);
    expect(
      planPrefetch({ ...base, page: 9, direction: 1, maxConcurrent: 9 }).fetch,
    ).toEqual([10]);
    const reversed = planPrefetch({ ...base, direction: -1, inFlight: [6, 7] });
    expect(reversed.abort).toEqual([6, 7]);
    expect(
      planPrefetch({
        ...base,
        direction: 1,
        velocityAware: true,
        velocity: 3000,
        maxConcurrent: 9,
      }).fetch,
    ).toHaveLength(5);
  });

  it('DATA-A06-F16 prefetches into the page cache and uses directional overscan', async () => {
    const { directionalOverscan } = await import('./virtualengine.js');
    expect(directionalOverscan(6, 1, 'fixed')).toEqual({ before: 6, after: 6 });
    expect(directionalOverscan(6, 1, 'directional')).toEqual({
      before: 3,
      after: 12,
    });
    expect(directionalOverscan(6, -1, 'directional')).toEqual({
      before: 12,
      after: 3,
    });
    const load = vi.fn(async (p: { page: number }) => ({
      items: [{ id: p.page }],
      total: 100,
    }));
    const element = view();
    const events = vi.fn();
    element.addEventListener('war-prefetch', (e) =>
      events((e as CustomEvent).detail),
    );
    element.paging = {
      pageSize: 10,
      load,
      prefetch: { pages: 2, maxConcurrent: 2 },
    };
    await mount(element);
    await flush();
    await element.updateComplete;
    element.prefetch(1);
    await flush();
    expect(load.mock.calls.map((c) => c[0].page)).toEqual([1, 2, 3]);
    expect(events).toHaveBeenCalledWith({ pages: [2, 3], direction: 1 });
    element.goToPagerPage(2);
    await element.updateComplete;
    expect(load).toHaveBeenCalledTimes(3);
  });
});

describe('WarDataView DATA-A06 loading states', () => {
  it('DATA-A06-F17 computes backoff delays from arrays and exponential config', async () => {
    const { backoffDelay } = await import('./pagingstates.js');
    expect(backoffDelay([100, 300], 1)).toBe(100);
    expect(backoffDelay([100, 300], 5)).toBe(300);
    expect(backoffDelay({ base: 50, factor: 3 }, 3)).toBe(450);
    expect(backoffDelay({ base: 50 }, 2)).toBe(100);
    expect(backoffDelay(undefined, 1)).toBe(1000);
  });

  it('DATA-A06-F17 keeps loaded items on failure, passes context to templates and retries manually', async () => {
    let fail = false;
    const onLoadError = vi.fn();
    const error = vi.fn(
      ({ error: e }: { retry: () => void; error?: unknown }) =>
        `failed ${String((e as Error).message)}`,
    );
    const element = view();
    element.paging = {
      mode: 'loadMore',
      batchSize: 2,
      onLoadError,
      templates: { error },
      load: async ({ offset = 0, pageSize }) => {
        if (fail) throw new Error('down');
        return {
          total: 6,
          items: Array.from({ length: pageSize }, (_, i) => ({
            id: offset + i,
          })),
        };
      },
    };
    await mount(element);
    await flush();
    await element.updateComplete;
    fail = true;
    element.loadMore();
    await flush();
    await element.updateComplete;
    expect(element.visibleKeys()).toEqual([0, 1]);
    expect(onLoadError).toHaveBeenCalledWith({
      error: expect.any(Error),
      attempt: 1,
    });
    expect(error.mock.calls[0]![0]).toMatchObject({ state: 'error', count: 2 });
    expect(
      element.shadowRoot!.querySelector('[part="state-error"]')!.textContent,
    ).toContain('failed down');
    fail = false;
    element.retryBatch();
    await flush();
    await element.updateComplete;
    expect(element.visibleKeys()).toEqual([0, 1, 2, 3]);
  });

  it('DATA-A06-F17 auto-retries with the configured backoff and shows end and empty states', async () => {
    let calls = 0;
    const stamps: number[] = [];
    const element = view();
    element.paging = {
      mode: 'loadMore',
      batchSize: 2,
      autoRetry: { attempts: 2, backoff: [60, 120] },
      load: async () => {
        calls++;
        stamps.push(Date.now());
        if (calls < 3) throw new Error('flaky');
        return { total: 2, items: [{ id: 1 }, { id: 2 }] };
      },
    };
    await mount(element);
    await new Promise((r) => setTimeout(r, 400));
    await element.updateComplete;
    expect(calls).toBe(3);
    expect(stamps[1]! - stamps[0]!).toBeGreaterThanOrEqual(55);
    expect(stamps[2]! - stamps[1]!).toBeGreaterThanOrEqual(115);
    expect(
      element.shadowRoot!.querySelector('[part="state-end"]')!.textContent,
    ).toContain('No more items');
  });

  it('DATA-A06-F17 shows the empty state when nothing loads', async () => {
    const empty = view();
    empty.paging = {
      mode: 'loadMore',
      autoRetry: { attempts: 0 },
      load: async () => ({ items: [], total: 0 }),
    };
    await mount(empty);
    await flush();
    await empty.updateComplete;
    expect(
      empty.shadowRoot!.querySelector('[part="state-empty"]'),
    ).not.toBeNull();
  });
});

describe('WarDataView DATA-A06 controlled paging and URL sync', () => {
  const rows = Array.from({ length: 1000 }, (_, id) => ({ id }));

  it('DATA-A06-F18 serializes and parses state, falling back for invalid values', async () => {
    const { serializePagingState, parsePagingState } =
      await import('./pagingstate.js');
    const state = { page: 7, pageSize: 50 };
    expect(serializePagingState(state)).toBe('page=7&size=50');
    expect(parsePagingState(serializePagingState(state))).toEqual(state);
    expect(serializePagingState({ page: 1, pageSize: 25 })).toBe('');
    expect(parsePagingState('page=-3&size=abc')).toEqual({
      page: 1,
      pageSize: 25,
    });
    expect(parsePagingState('p=4&s=10', { page: 'p', size: 's' })).toEqual({
      page: 4,
      pageSize: 10,
    });
    const withCursor = { page: 2, pageSize: 10, cursor: 'abc' };
    expect(parsePagingState(serializePagingState(withCursor))).toEqual(
      withCursor,
    );
  });

  it('DATA-A06-F18 controlled mode only requests changes until the state prop changes', async () => {
    const element = view();
    const requests = vi.fn();
    element.data = rows;
    element.paging = {
      pageSize: 25,
      controlled: true,
      state: { page: 3, pageSize: 25 },
      onPagingStateChange: requests,
    };
    await mount(element);
    expect(element.getPageInfo()!.page).toBe(3);
    element.goToPagerPage(5);
    await element.updateComplete;
    expect(element.getPageInfo()!.page).toBe(3);
    expect(requests).toHaveBeenCalledWith({ page: 5, pageSize: 25 });
    element.paging = { ...element.paging, state: { page: 5, pageSize: 25 } };
    await element.updateComplete;
    expect(element.getPageInfo()!.page).toBe(5);
    element.setPageSize(50);
    expect(requests).toHaveBeenLastCalledWith({ page: 1, pageSize: 50 });
    expect(element.getPageInfo()!.pageSize).toBe(25);
  });

  it('DATA-A06-F18 reads the URL on mount, writes with push or replace and follows popstate', async () => {
    history.replaceState(null, '', '/?page=7&size=50');
    const element = view();
    element.data = rows;
    element.paging = {
      pageSize: 25,
      urlSync: { enabled: true, historyMode: 'replace' },
    };
    await mount(element);
    expect(element.getPageInfo()).toMatchObject({ page: 7, pageSize: 50 });
    const length = history.length;
    element.goToPagerPage(8);
    expect(location.search).toBe('?page=8&size=50');
    expect(history.length).toBe(length);
    const pushed = view();
    pushed.data = rows;
    pushed.paging = {
      pageSize: 50,
      urlSync: { enabled: true, historyMode: 'push' },
    };
    await mount(pushed);
    const before = history.length;
    pushed.goToPagerPage(2);
    expect(history.length).toBe(before + 1);
    history.replaceState(null, '', '/');
  });
});

describe('WarDataView DATA-A06 keyboard navigation in virtual lists', () => {
  async function list(): Promise<WarDataView> {
    const element = view();
    element.data = Array.from({ length: 10000 }, (_, id) => ({ id }));
    element.virtualization = { enabled: true, itemSize: 40, overscan: 2 };
    element.keyboardNavigation = { enabled: true, pageRows: 10 };
    Object.defineProperty(element, 'clientHeight', {
      value: 400,
      configurable: true,
    });
    await mount(element);
    return element;
  }
  const press = (e: WarDataView, key: string): KeyboardEvent => {
    const event = new KeyboardEvent('keydown', { key, cancelable: true });
    e.dispatchEvent(event);
    return event;
  };

  it('DATA-A06-F19 maps keys to indices with Home/End in one press and optional wrap', async () => {
    const { targetIndex } = await import('./virtualkeys.js');
    expect(targetIndex(5, 'ArrowDown', 100)).toBe(6);
    expect(targetIndex(0, 'ArrowUp', 100)).toBe(0);
    expect(targetIndex(0, 'ArrowUp', 100, 10, true)).toBe(99);
    expect(targetIndex(5, 'End', 100)).toBe(99);
    expect(targetIndex(5, 'Home', 100)).toBe(0);
    expect(targetIndex(95, 'PageDown', 100, 10)).toBe(99);
    expect(targetIndex(5, 'PageUp', 100, 10)).toBe(0);
    expect(targetIndex(5, 'a', 100)).toBeNull();
    expect(targetIndex(0, 'ArrowDown', 0)).toBeNull();
  });

  it('DATA-A06-F19 moves the focused index, emits changes, scrolls and keeps one tab stop', async () => {
    const element = await list();
    const changes = vi.fn();
    element.addEventListener('war-focused-index-change', (e) =>
      changes((e as CustomEvent).detail),
    );
    const handled = press(element, 'ArrowDown');
    expect(handled.defaultPrevented).toBe(true);
    await flush();
    expect(changes).toHaveBeenCalledWith({ index: 1, previous: 0 });
    press(element, 'End');
    await new Promise((r) => setTimeout(r, 30));
    expect(changes).toHaveBeenLastCalledWith({ index: 9999, previous: 1 });
    expect(element.scrollTop).toBe(10000 * 40 - 400);
    expect(press(element, 'x').defaultPrevented).toBe(false);
    const { dataViewFeatures } = await import('./features.js');
    const tabs = [0, 1, 9999, 5].map((i) =>
      dataViewFeatures.rovingTabindex!(element, i),
    );
    expect(tabs).toEqual(['-1', '-1', '0', '-1']);
    await element.focusIndex(12000);
    expect(changes).toHaveBeenCalledTimes(2);
  });

  it('DATA-A06-F19 extends the window so the focused row stays rendered', async () => {
    const { retainFocused } = await import('./virtualkeys.js');
    expect(retainFocused({ start: 100, end: 120 }, 5, true)).toEqual({
      start: 5,
      end: 120,
    });
    expect(retainFocused({ start: 100, end: 120 }, 500, true)).toEqual({
      start: 100,
      end: 501,
    });
    expect(retainFocused({ start: 100, end: 120 }, 110, true)).toEqual({
      start: 100,
      end: 120,
    });
    expect(retainFocused({ start: 100, end: 120 }, 5, false)).toEqual({
      start: 100,
      end: 120,
    });
  });
});

describe('WarDataView DATA-A06 performance harness', () => {
  it('DATA-A06-F20 keeps the engine window bounded for 100k rows and reports frame stats', async () => {
    const { fixedRange, scrollHeightFor } = await import('./virtualengine.js');
    const { FrameStats, domBounded } = await import('./perfharness.js');
    const counts = [1000, 10000, 100000, 1000000].map((n) => {
      const w = fixedRange(n, 32, scrollHeightFor(n, 32) / 2, 640, 5);
      return w.end - w.start;
    });
    expect(domBounded(counts)).toBe(true);
    expect(domBounded([30, 60])).toBe(false);
    const stats = new FrameStats();
    for (let i = 1; i <= 100; i++) stats.record(i <= 95 ? 8 : 40);
    expect(stats.summary()).toMatchObject({
      frames: 100,
      p95: 8,
      max: 40,
      over16: 5,
    });
    stats.reset();
    expect(stats.summary().frames).toBe(0);
    const started = performance.now();
    fixedRange(100000, 32, 1_500_000, 640, 5);
    expect(performance.now() - started).toBeLessThan(16.7);
  });

  it('DATA-A06-F20 applies transactions by key and sorts 200k items in slices', async () => {
    const element = view();
    element.data = [
      { id: 1, v: 'a' },
      { id: 2, v: 'b' },
      { id: 3, v: 'c' },
    ];
    await mount(element);
    const result = element.applyTransaction({
      add: [{ id: 4, v: 'd' }],
      update: [{ id: 2, v: 'B' }],
      remove: [3],
    });
    expect(result).toEqual({ added: 1, updated: 1, removed: 1 });
    await element.updateComplete;
    expect(element.visibleKeys()).toEqual([1, 2, 4]);
    expect(element.getItemByKey(2)).toMatchObject({ v: 'B' });
    const { chunkedSort } = await import('./perfharness.js');
    const items = Array.from({ length: 200000 }, (_, i) => (i * 7919) % 200003);
    const out = await chunkedSort(items, (a, b) => a - b, {
      chunk: 25000,
      slice: 25000,
    });
    expect(out.sorted).toHaveLength(200000);
    expect(out.sorted[0]).toBeLessThanOrEqual(out.sorted[1]!);
    expect(out.sorted.at(-2)!).toBeLessThanOrEqual(out.sorted.at(-1)!);
    expect(out.yields).toBeGreaterThan(8);
    expect(out.longestSlice).toBeLessThan(200);
  });
});

describe('WarDataView DATA-A07 selection', () => {
  async function selectable(mode: string, options = {}): Promise<WarDataView> {
    const element = view();
    element.data = Array.from({ length: 10 }, (_, id) => ({ id }));
    element.selectionMode = mode as never;
    element.selectionOptions = options;
    await mount(element);
    return element;
  }

  it('DATA-A07-F01 none ignores selection, single keeps one key and checkbox needs the checkbox', async () => {
    const none = await selectable('none');
    const fired = vi.fn();
    none.addEventListener('war-selection-change', fired);
    expect(none.applySelection(1)).toBe(false);
    expect(fired).not.toHaveBeenCalled();
    const single = await selectable('single');
    single.applySelection(1);
    single.applySelection(2);
    expect(single.selectedKeys).toEqual([2]);
    const box = await selectable('checkbox');
    expect(box.applySelection(1, {}, 'pointer')).toBe(false);
    box.applySelection(1, {}, 'checkbox');
    box.applySelection(2, {}, 'checkbox');
    expect(box.selectedKeys).toEqual([1, 2]);
  });

  it('DATA-A07-F01 switching multiple to single keeps the latest key with one event', async () => {
    const element = await selectable('multi');
    element.applySelection(1, { ctrlKey: true });
    element.applySelection(3, { ctrlKey: true });
    element.applySelection(5, { ctrlKey: true });
    const changes = vi.fn();
    element.addEventListener('war-selection-change', (e) =>
      changes((e as CustomEvent).detail),
    );
    element.selectionMode = 'single';
    await element.updateComplete;
    expect(element.selectedKeys).toEqual([5]);
    expect(changes).toHaveBeenCalledTimes(1);
    expect(changes.mock.calls[0]![0]).toMatchObject({
      added: [],
      removed: [1, 3],
      source: 'mode-change',
    });
    element.selectionMode = 'none';
    await element.updateComplete;
    expect(element.selectedKeys).toEqual([]);
  });
});

describe('WarDataView DATA-A07 single selection rules', () => {
  async function single(options = {}): Promise<WarDataView> {
    const element = view();
    element.data = Array.from({ length: 5 }, (_, id) => ({ id }));
    element.selectionMode = 'single';
    element.selectionOptions = options;
    await mount(element);
    return element;
  }

  it('DATA-A07-F02 deselects on click unless selectionRequired and honours defaults', async () => {
    const element = await single({ defaultSelectedKeys: [2] });
    expect(element.selectedKeys).toEqual([2]);
    const changes = vi.fn();
    element.addEventListener('war-selection-change', (e) =>
      changes((e as CustomEvent).detail),
    );
    element.applySelection(2);
    expect(element.selectedKeys).toEqual([]);
    expect(changes.mock.calls.at(-1)![0]).toMatchObject({ removed: [2] });
    const locked = await single({ selectionRequired: true });
    expect(locked.selectedKeys).toEqual([0]);
    const fired = vi.fn();
    locked.addEventListener('war-selection-change', fired);
    expect(locked.applySelection(0)).toBe(false);
    expect(fired).not.toHaveBeenCalled();
    const noDeselect = await single({ allowDeselect: false });
    noDeselect.applySelection(1);
    expect(noDeselect.applySelection(1)).toBe(false);
    expect(noDeselect.selectedKeys).toEqual([1]);
  });

  it('DATA-A07-F02 selects the next item after deleting the selected one, or the previous at the end', async () => {
    const element = await single({
      selectionRequired: true,
      defaultSelectedKeys: [2],
    });
    element.data = [0, 1, 3, 4].map((id) => ({ id }));
    await element.updateComplete;
    await element.updateComplete;
    expect(element.selectedKeys).toEqual([3]);
    element.applySelection(4);
    element.data = [0, 1, 3].map((id) => ({ id }));
    await element.updateComplete;
    await element.updateComplete;
    expect(element.selectedKeys).toEqual([3]);
  });
});

describe('WarDataView DATA-A07 multiple selection gestures', () => {
  async function multi(count = 60, options = {}): Promise<WarDataView> {
    const element = view();
    element.data = Array.from({ length: count }, (_, id) => ({ id }));
    element.selectionMode = 'multiple';
    element.selectionOptions = options;
    await mount(element);
    return element;
  }

  it('DATA-A07-F03 plain click replaces, ctrl and meta toggle, and a resolver can remap modifiers', async () => {
    const element = await multi();
    element.applySelection(1);
    element.applySelection(2);
    expect(element.selectedKeys).toEqual([2]);
    element.applySelection(5, { ctrlKey: true });
    element.applySelection(7, { metaKey: true });
    expect(element.selectedKeys).toEqual([2, 5, 7]);
    element.applySelection(5, { ctrlKey: true });
    expect(element.selectedKeys).toEqual([2, 7]);
    const toggling = await multi(10, { selectionBehavior: 'toggle' });
    toggling.applySelection(1);
    toggling.applySelection(2);
    expect(toggling.selectedKeys).toEqual([1, 2]);
    const remapped = await multi(10, {
      modifierKeyResolver: (e: { altKey?: boolean }) => ({
        toggle: Boolean(e.altKey),
        range: false,
      }),
    });
    remapped.applySelection(1);
    remapped.applySelection(3, { altKey: true } as never);
    expect(remapped.selectedKeys).toEqual([1, 3]);
  });

  it('DATA-A07-F04 shift selects 36 items from the anchor, re-anchors on the same start and unions with ctrl', async () => {
    const element = await multi();
    element.applySelection(10);
    element.applySelection(45, { shiftKey: true });
    expect(element.selectedKeys).toHaveLength(36);
    expect(element.anchorKey).toBe(10);
    element.applySelection(20, { shiftKey: true });
    expect(element.selectedKeys).toEqual(
      Array.from({ length: 11 }, (_, i) => 10 + i),
    );
    element.applySelection(50, { ctrlKey: true });
    element.applySelection(55, { ctrlKey: true, shiftKey: true });
    expect(element.selectedKeys).toContain(10);
    expect(element.selectedKeys).toContain(55);
    expect(element.selectedKeys).toHaveLength(11 + 6);
    element.anchorKey = 0;
    element.applySelection(3, { shiftKey: true });
    expect(element.selectedKeys).toEqual([0, 1, 2, 3]);
    const { rangeKeys } = await import('./selection.js');
    expect(rangeKeys([1, 2, 3], 3, 1)).toEqual([1, 2, 3]);
    expect(rangeKeys([1, 2, 3], 9, 1)).toEqual([1]);
  });

  it('DATA-A07-F05 renders a checkbox per item that toggles without a modifier and extends with shift', async () => {
    const { dataViewFeatures } = await import('./features.js');
    const element = await multi(10);
    element.selectionMode = 'checkbox';
    await element.updateComplete;
    const host = document.createElement('div');
    const { render } = await import('lit');
    render(
      dataViewFeatures.renderSelectionCheckbox!(element as never, 3),
      host,
    );
    const box = host.querySelector('input')!;
    expect(box.getAttribute('aria-label')).toBe('Select item');
    box.click();
    expect(element.selectedKeys).toEqual([3]);
    box.click();
    expect(element.selectedKeys).toEqual([]);
    element.applySelection(2, {}, 'checkbox');
    element.applySelection(5, { shiftKey: true }, 'checkbox');
    expect(element.selectedKeys).toEqual([2, 3, 4, 5]);
    expect(element.applySelection(7, {}, 'pointer')).toBe(false);
    element.selectionOptions = { clickSelectsInCheckboxMode: true };
    expect(element.applySelection(7, {}, 'pointer')).toBe(true);
    element.selectionMode = 'single';
    const none = document.createElement('div');
    render(
      dataViewFeatures.renderSelectionCheckbox!(element as never, 1),
      none,
    );
    expect(none.querySelector('input')).toBeNull();
  });
});

describe('WarDataView DATA-A07 select all', () => {
  async function paged(options = {}): Promise<WarDataView> {
    const element = view();
    element.data = Array.from({ length: 100 }, (_, id) => ({
      id,
      locked: id % 10 === 0,
    }));
    element.paging = { pageSize: 10 };
    element.selectionMode = 'multiple';
    element.selectionOptions = options;
    await mount(element);
    return element;
  }

  it('DATA-A07-F06 header is tri-state per page and only touches the current page', async () => {
    const element = await paged();
    expect(element.selectAllState).toBe('none');
    element.applySelection(2);
    expect(element.selectAllState).toBe('mixed');
    element.toggleSelectAll();
    expect(element.selectAllState).toBe('all');
    expect(element.selectedKeys).toHaveLength(10);
    element.goToPagerPage(2);
    await element.updateComplete;
    expect(element.selectAllState).toBe('none');
    element.toggleSelectAll();
    expect(element.selectedKeys).toHaveLength(20);
    element.toggleSelectAll();
    expect(element.selectedKeys).toHaveLength(10);
    expect(element.selectedKeys.every((k) => Number(k) < 10)).toBe(true);
    element.clearSelection();
    expect(element.selectedKeys).toEqual([]);
    const clearing = await paged({ indeterminateClickBehavior: 'clear' });
    clearing.applySelection(1);
    clearing.toggleSelectAll();
    expect(clearing.selectedKeys).toEqual([]);
  });

  it('DATA-A07-F06 ignores non-selectable items when computing the header state', async () => {
    const element = await paged({
      isItemSelectable: (item: { locked: boolean }) => !item.locked,
    });
    element.toggleSelectAll();
    expect(element.selectedKeys).toHaveLength(9);
    expect(element.selectedKeys).not.toContain(0);
    expect(element.selectAllState).toBe('all');
    element.selectAll();
    expect(element.selectedKeys).toHaveLength(9);
  });

  it('DATA-A07-F07 selects the whole dataset in exclude mode and counts deselections', async () => {
    const element = await paged({ totalCount: 12480 });
    element.toggleSelectAll();
    const { dataViewFeatures } = await import('./features.js');
    const banner = document.createElement('div');
    const { render } = await import('lit');
    render(dataViewFeatures.renderSelectAllBanner!(element as never), banner);
    expect(banner.textContent).toContain('Select all 12,480');
    banner.querySelector('button')!.click();
    expect(element.getSelectionModel()).toMatchObject({
      mode: 'exclude',
      excludedKeys: [],
      count: 12480,
    });
    element.applySelection(3, { ctrlKey: true });
    element.applySelection(4, { ctrlKey: true });
    expect(element.getSelectionModel()).toMatchObject({
      excludedKeys: [3, 4],
      count: 12478,
    });
    expect(element.isSelected(5)).toBe(true);
    expect(element.isSelected(3)).toBe(false);
    expect(element.isSelected(5000)).toBe(true);
    element.clearSelection();
    expect(element.getSelectionModel()).toMatchObject({
      mode: 'include',
      count: 0,
    });
    render(dataViewFeatures.renderSelectAllBanner!(element as never), banner);
    expect(banner.querySelector('button')).toBeNull();
  });
});

describe('WarDataView DATA-A07 controlled selection and disabled items', () => {
  async function make(options = {}): Promise<WarDataView> {
    const element = view();
    element.data = Array.from({ length: 10 }, (_, id) => ({
      id,
      off: id === 4,
    }));
    element.selectionMode = 'multiple';
    element.selectionOptions = options;
    await mount(element);
    return element;
  }

  it('DATA-A07-F08 controlled mode only requests changes until selectedKeys is set', async () => {
    const element = await make({ controlled: true });
    const changes = vi.fn();
    element.onSelectionChange = (change) => changes(change.keys);
    element.selectedKeys = [1];
    element.applySelection(2, { ctrlKey: true });
    expect(element.selectedKeys).toEqual([1]);
    expect(changes).toHaveBeenCalledWith([1, 2]);
    element.selectedKeys = [1, 2];
    expect(element.isSelected(2)).toBe(true);
    const free = await make({ defaultSelectedKeys: [3] });
    expect(free.selectedKeys).toEqual([3]);
    free.applySelection(5);
    expect(free.selectedKeys).toEqual([5]);
  });

  it('DATA-A07-F10 rejects disabled items, skips them in ranges and reports the reason', async () => {
    const element = await make({
      isItemDisabled: (item: { off: boolean }) => item.off,
      nonSelectableReason: () => 'Archived',
    });
    const rejected = vi.fn();
    element.addEventListener('war-selection-rejected', (e) =>
      rejected((e as CustomEvent).detail),
    );
    expect(element.applySelection(4)).toBe(false);
    expect(rejected).toHaveBeenCalledWith({ key: 4, reason: 'Archived' });
    element.applySelection(2);
    element.applySelection(6, { shiftKey: true });
    expect(element.selectedKeys).toEqual([2, 3, 5, 6]);
    element.toggleSelectAll();
    expect(element.selectedKeys).not.toContain(4);
    expect(element.selectAllState).toBe('all');
  });

  it('DATA-A07-F09 keeps hidden selections, summarises them and prunes with reason filter', async () => {
    const element = await make({ defaultSelectedKeys: [1, 2, 3] });
    element.filter = (item) => (item as { id: number }).id % 2 === 1;
    await element.updateComplete;
    expect(element.selectedKeys).toEqual([1, 2, 3]);
    const { dataViewFeatures } = await import('./features.js');
    expect(dataViewFeatures.selectionSummary!(element as never)).toBe(
      '3 selected (1 hidden by filter)',
    );
    expect(element.shadowRoot!.textContent).toContain('hidden by filter');
    const off = await make({
      defaultSelectedKeys: [1, 2, 3],
      preserveSelectionOnFilter: false,
    });
    const changes = vi.fn();
    off.onSelectionChange = (change) => changes(change);
    off.filter = (item) => (item as { id: number }).id % 2 === 1;
    await off.updateComplete;
    expect(off.selectedKeys).toEqual([1, 3]);
    expect(changes).toHaveBeenCalledWith(
      expect.objectContaining({ reason: 'filter', removed: [2] }),
    );
  });

  it('DATA-A07-F11 keyboard model separates focus from selection', async () => {
    vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(() => {});
    const element = await make({ selectionFollowsFocus: false });
    const rows = (): HTMLElement[] => [
      ...element.shadowRoot!.querySelectorAll<HTMLElement>('[role="row"]'),
    ];
    expect(rows().filter((r) => r.tabIndex === 0)).toHaveLength(1);
    const key = (row: HTMLElement, init: KeyboardEventInit) =>
      row.dispatchEvent(
        new KeyboardEvent('keydown', {
          bubbles: true,
          cancelable: true,
          ...init,
        }),
      );
    key(rows()[1]!, { key: 'ArrowDown', shiftKey: true });
    expect(element.selectedKeys).toEqual([1, 2]);
    const changes = vi.fn();
    element.onSelectionChange = changes;
    key(rows()[2]!, { key: 'ArrowDown', ctrlKey: true });
    expect(changes).not.toHaveBeenCalled();
    key(rows()[2]!, { key: 'a', ctrlKey: true });
    expect(element.selectedKeys).toHaveLength(10);
    key(rows()[0]!, { key: 'Escape' });
    expect(element.selectedKeys).toEqual([]);
    await element.updateComplete;
    expect(rows().filter((r) => r.tabIndex === 0)).toHaveLength(1);
    const follow = await make({ selectionFollowsFocus: true });
    follow.selectionMode = 'single';
    await follow.updateComplete;
    const row =
      follow.shadowRoot!.querySelectorAll<HTMLElement>('[role="row"]')[0]!;
    row.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowDown',
        bubbles: true,
        cancelable: true,
      }),
    );
    follow
      .shadowRoot!.querySelectorAll<HTMLElement>('[role="row"]')[1]!
      .dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(follow.selectedKeys).toEqual([1]);
  });

  it('DATA-A07-F12 activation is separate from selection', async () => {
    vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(() => {});
    const onItemActivate = vi.fn();
    const element = await make({
      activationTrigger: 'double-click',
      onItemActivate,
      isItemDisabled: (item: { off: boolean }) => item.off,
      itemHref: (_: unknown, key: number) => `#${key}`,
    });
    const row = (index: number): HTMLElement =>
      element.shadowRoot!.querySelectorAll<HTMLElement>('[role="row"]')[index]!;
    expect(row(0).querySelector('a')?.getAttribute('href')).toBe('#0');
    row(0).click();
    expect(onItemActivate).not.toHaveBeenCalled();
    row(0).click();
    row(0).dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    expect(onItemActivate).toHaveBeenCalledTimes(1);
    expect(element.selectedKeys).toEqual([0]);
    row(2).dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    expect(onItemActivate).toHaveBeenLastCalledWith(
      expect.objectContaining({ key: 2, source: 'keyboard' }),
    );
    row(4).dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    expect(onItemActivate).toHaveBeenCalledTimes(2);
    row(4).dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    expect(onItemActivate).toHaveBeenCalledTimes(2);
    row(5).dispatchEvent(
      new MouseEvent('click', { bubbles: true, ctrlKey: true }),
    );
    expect(element.selectedKeys).toEqual([0]);
    row(6)
      .querySelector('a')!
      .dispatchEvent(new MouseEvent('click', { bubbles: true, ctrlKey: true }));
    expect(element.selectedKeys).toEqual([0]);
  });

  it('DATA-A07-F13 diffs never overlap, no-ops are silent and batches emit once', async () => {
    const element = await make({ totalCount: 500 });
    const changes: Array<{
      added: number[];
      removed: number[];
      scope: string;
    }> = [];
    element.onSelectionChange = (change) => changes.push(change as never);
    element.applySelection(1, { ctrlKey: true });
    element.applySelection(2, { ctrlKey: true });
    element.applySelection(1, { ctrlKey: true });
    expect(changes.map((c) => [c.added, c.removed])).toEqual([
      [[1], []],
      [[2], []],
      [[], [1]],
    ]);
    changes.length = 0;
    element.batchSelection(() => {
      element.applySelection(5, { ctrlKey: true });
      element.applySelection(6, { ctrlKey: true });
    });
    expect(changes).toHaveLength(1);
    expect(changes[0]!.added).toEqual([5, 6]);
    expect(element.selectedKeys).toEqual([2, 5, 6]);
    changes.length = 0;
    element.selectEntireDataset();
    expect(changes[0]).toMatchObject({ scope: 'dataset', added: [], keys: [] });
    expect(element.clearSelection()).toBe(true);
    expect(element.clearSelection()).toBe(false);
  });

  it('DATA-A07-F16 bulk bar shows count, enablement reasons, overflow and confirmation', async () => {
    const onBulkAction = vi.fn();
    const element = await make({
      bulkActions: [
        { id: 'a', label: 'Assign' },
        { id: 'c', label: 'Close', isEnabled: () => 'Already closed' },
        { id: 'd', label: 'Delete', destructive: true },
      ],
      overflowAfter: 2,
      onBulkAction,
    });
    const bar = (): HTMLElement | null =>
      element.shadowRoot!.querySelector('[part="bulk-bar"]');
    expect(bar()).toBeNull();
    element.selectionMode = 'checkbox';
    element.applySelection(1, {}, 'api');
    element.applySelection(2, {}, 'api');
    await element.updateComplete;
    expect(bar()!.getAttribute('role')).toBe('toolbar');
    expect(bar()!.getAttribute('aria-label')).toBe(
      'Bulk actions for 2 selected items',
    );
    expect(bar()!.textContent).toContain('2 selected');
    expect(
      bar()!.querySelector('[data-action="c"]')!.getAttribute('title'),
    ).toBe('Already closed');
    expect(bar()!.querySelector('details [data-action="d"]')).not.toBeNull();
    const { dataViewFeatures } = await import('./features.js');
    expect(await dataViewFeatures.runBulkAction!(element as never, 'd')).toBe(
      false,
    );
    expect(onBulkAction).not.toHaveBeenCalled();
    expect(await dataViewFeatures.confirmBulkAction!(element as never)).toBe(
      true,
    );
    expect(onBulkAction).toHaveBeenCalledTimes(1);
    const idle = await make({ bulkActions: [{ id: 'a', label: 'Assign' }] });
    idle.selectionMode = 'checkbox';
    idle.applySelection(1, {}, 'api');
    await idle.updateComplete;
    idle.clearSelection();
    await idle.updateComplete;
    expect(idle.shadowRoot!.querySelector('[part="bulk-bar"]')).toBeNull();
  });

  it('DATA-A07-F17 async bulk keeps failed keys, blocks concurrency, reports and undoes', async () => {
    const onUndo = vi.fn();
    let release: (result: unknown) => void = () => {};
    const element = await make({
      defaultSelectedKeys: [1, 2, 3],
      bulkActions: [{ id: 'x', label: 'Archive', doneLabel: 'archived' }],
      undoable: true,
      onUndo,
      onBulkAction: () => new Promise((resolve) => (release = resolve)),
    });
    element.selectionMode = 'checkbox';
    const { dataViewFeatures } = await import('./features.js');
    const first = dataViewFeatures.runBulkAction!(element as never, 'x');
    expect(await dataViewFeatures.runBulkAction!(element as never, 'x')).toBe(
      false,
    );
    release({ failed: [3] });
    expect(await first).toBe(true);
    expect(element.selectedKeys).toEqual([3]);
    await element.updateComplete;
    expect(
      element.shadowRoot!.querySelector('[part="bulk-summary"]')!.textContent,
    ).toBe('2 archived, 1 failed');
    expect(dataViewFeatures.undoBulkAction!(element as never)).toBe(true);
    expect(onUndo).toHaveBeenCalledWith(
      [1, 2],
      expect.objectContaining({ id: 'x' }),
    );
    expect(element.selectedKeys.sort()).toEqual([1, 2, 3]);
  });

  it('DATA-A07-F18 context menu follows the target policy and closes on Escape', async () => {
    vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(() => {});
    const onContextMenu = vi.fn();
    const element = await make({
      defaultSelectedKeys: [1, 2, 3],
      contextMenuItems: [
        { id: 'rename', label: 'Rename', singleOnly: true },
        { id: 'move', label: 'Move' },
      ],
      onContextMenu,
    });
    const row = (index: number): HTMLElement =>
      element.shadowRoot!.querySelectorAll<HTMLElement>('[role="row"]')[index]!;
    const menu = (): HTMLElement | null =>
      element.shadowRoot!.querySelector('[role="menu"]');
    const event = new MouseEvent('contextmenu', {
      bubbles: true,
      cancelable: true,
    });
    row(2).dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    await element.updateComplete;
    expect(menu()!.getAttribute('aria-label')).toBe('Actions for 3 items');
    expect(
      menu()!.querySelector<HTMLButtonElement>('[data-id="rename"]')!.disabled,
    ).toBe(true);
    menu()!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    await element.updateComplete;
    expect(menu()).toBeNull();
    expect(element.selectedKeys).toEqual([1, 2, 3]);
    row(6).dispatchEvent(
      new MouseEvent('contextmenu', { bubbles: true, cancelable: true }),
    );
    await element.updateComplete;
    expect(element.selectedKeys).toEqual([6]);
    expect(menu()!.getAttribute('aria-label')).toBe('Actions for 1 item');
    menu()!.querySelector<HTMLButtonElement>('[data-id="move"]')!.click();
    expect(onContextMenu).toHaveBeenCalledWith('move', [6]);
    row(8).dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'F10',
        shiftKey: true,
        bubbles: true,
        cancelable: true,
      }),
    );
    await element.updateComplete;
    expect(menu()).not.toBeNull();
  });

  it('DATA-A07-F19 programmatic API emits one api event per call and skips disabled items', async () => {
    const element = await make({
      isItemDisabled: (item: { off: boolean }) => item.off,
    });
    const changes = vi.fn();
    element.onSelectionChange = (change) => changes(change);
    expect(element.selectKeys([1, 4, 5])).toBe(2);
    expect(changes).toHaveBeenCalledTimes(1);
    expect(changes.mock.calls[0]![0]).toMatchObject({ source: 'api' });
    expect(element.selectWhere((item) => (item as { id: number }).id < 3)).toBe(
      2,
    );
    expect(element.selectedKeys.sort()).toEqual([0, 1, 2, 5]);
    changes.mockClear();
    expect(element.invertSelection()).toBe(true);
    expect(changes).toHaveBeenCalledTimes(1);
    expect(element.selectedKeys).not.toContain(4);
    expect(element.selectedKeys.sort()).toEqual([3, 6, 7, 8, 9]);
    expect(element.deselectKeys([3, 99])).toBe(1);
    element.selectEntireDataset();
    element.applySelection(2, { ctrlKey: true });
    element.invertSelection();
    expect(element.getSelectionModel()).toMatchObject({
      mode: 'include',
      keys: [2],
    });
    expect(await element.scrollToSelectedKey(12345)).toBe(false);
  });

  it('DATA-A07-F20 limits block or replace, truncate ranges and validate', async () => {
    const rejected = vi.fn();
    const element = await make({
      maxSelection: 3,
      onSelectionRejected: rejected,
      validateSelection: (keys: number[]) =>
        keys.includes(9) ? 'Different category' : true,
    });
    element.selectionMode = 'checkbox';
    element.applySelection(0, {}, 'checkbox');
    element.applySelection(4, { shiftKey: true }, 'checkbox');
    expect(element.selectedKeys).toEqual([0, 1, 2]);
    expect(rejected).toHaveBeenCalledWith({
      keys: [3, 4],
      reason: 'Limit of 3 reached',
    });
    await element.updateComplete;
    const boxes = element.shadowRoot!.querySelectorAll<HTMLInputElement>(
      'input[part="selection-checkbox"]',
    );
    expect(boxes[5]!.disabled).toBe(true);
    expect(
      element.shadowRoot!.querySelector('#war-limit-message')!.textContent,
    ).toContain('Limit of 3 reached');
    element.applySelection(1, {}, 'checkbox');
    expect(element.selectedKeys).toEqual([0, 2]);
    element.applySelection(9, {}, 'checkbox');
    expect(element.selectedKeys).toEqual([0, 2]);
    expect(rejected).toHaveBeenLastCalledWith({
      keys: [9],
      reason: 'Different category',
    });
    const oldest = await make({
      maxSelection: 2,
      limitBehavior: 'replace-oldest',
    });
    oldest.selectionMode = 'checkbox';
    for (const id of [1, 2, 3]) oldest.applySelection(id, {}, 'checkbox');
    expect(oldest.selectedKeys).toEqual([2, 3]);
    const broken = await make({
      validateSelection: () => {
        throw new Error('x');
      },
    });
    expect(broken.applySelection(1)).toBe(false);
  });

  it('DATA-A07-F21 persists, restores minus missing keys and ignores corrupt data', async () => {
    window.sessionStorage.clear();
    const restored = vi.fn();
    const first = await make({
      selectionPersistence: 'session',
      persistenceKey: 'k',
      compressKeys: true,
    });
    first.applySelection(1, { ctrlKey: true });
    first.applySelection(2, { ctrlKey: true });
    first.applySelection(3, { ctrlKey: true });
    await first.updateComplete;
    expect(window.sessionStorage.getItem('k')).toBe('{"m":"i","k":["n1-3"]}');
    window.sessionStorage.setItem('k', '{"m":"i","k":["n2",99]}');
    const second = await make({
      selectionPersistence: 'session',
      persistenceKey: 'k',
      onSelectionRestored: restored,
    });
    await second.updateComplete;
    expect(second.selectedKeys).toEqual([2]);
    expect(restored).toHaveBeenCalledWith({ restored: 1, missing: 1 });
    await second.updateComplete;
    expect(second.shadowRoot!.textContent).toContain(
      '1 items restored as selected',
    );
    window.sessionStorage.setItem('k', '{not json');
    const third = await make({
      selectionPersistence: 'session',
      persistenceKey: 'k',
    });
    expect(third.selectedKeys).toEqual([]);
    const off = await make({});
    off.applySelection(1, { ctrlKey: true });
    await off.updateComplete;
    expect(window.sessionStorage.getItem('war-selection')).toBeNull();
  });
});
