// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineWarGrid, type WarGridElement } from './element.js';
import {
  mergeChanges,
  openStream,
  type WarGridServerChange,
  type WarGridServerData,
  type WarGridServerRequest,
} from './element-server.js';
import { wrapServerData } from './element-server-extras.js';

interface Row extends Record<string, unknown> {
  id: number;
  name: string;
}
const request = (
  signal = new AbortController().signal,
): WarGridServerRequest => ({
  sort: [{ columnId: 'name', direction: 'asc' }],
  filterModel: { name: 'a' },
  quickFilter: 'q',
  pageIndex: 0,
  pageSize: 10,
  signal,
});
const never = () => new Promise<never>(() => {});
const deferred = () => {
  let done!: () => void;
  const promise = new Promise<{ rows: Row[]; totalCount: number }>(
    (resolve) => {
      done = () => resolve({ rows: [], totalCount: 0 });
    },
  );
  return { promise, done };
};
const frame = () => document.createElement('div');

afterEach(() => document.body.replaceChildren());

describe('concurrency limit (GRID-A04-F17)', () => {
  it('runs at most maxConcurrent requests and starts the next when one ends', async () => {
    const gates = [deferred(), deferred(), deferred()];
    let started = 0;
    const wrapped = wrapServerData<Row>(
      { maxConcurrent: 2, load: () => gates[started++]!.promise },
      frame(),
      () => 'en',
    );
    const runs = gates.map(() => wrapped.data.load(request()));
    await Promise.resolve();
    await Promise.resolve();
    expect(started).toBe(2);
    gates[0]!.done();
    await runs[0];
    await vi.waitFor(() => expect(started).toBe(3));
    gates[1]!.done();
    gates[2]!.done();
    await Promise.all(runs);
  });

  it('drops a waiting request that is aborted without calling the server', async () => {
    const gate = deferred();
    const load = vi.fn(() => gate.promise);
    const wrapped = wrapServerData<Row>(
      { maxConcurrent: 1, load },
      frame(),
      () => 'en',
    );
    const first = wrapped.data.load(request());
    const control = new AbortController();
    const second = wrapped.data.load(request(control.signal));
    control.abort();
    await expect(second).rejects.toThrow('Aborted');
    gate.done();
    await first;
    expect(load).toHaveBeenCalledTimes(1);
  });
});

describe('server operations and their notes (GRID-A04-F08, F11)', () => {
  it('does not send the sort or filters the server does not run', async () => {
    const load = vi.fn(() => Promise.resolve({ rows: [], totalCount: 0 }));
    const wrapped = wrapServerData<Row>(
      { operations: { filter: false }, load },
      frame(),
      () => 'en',
    );
    await wrapped.data.load(request());
    const sent = (load.mock.calls[0] as unknown as [WarGridServerRequest])[0];
    expect(sent.filterModel).toEqual({});
    expect(sent.quickFilter).toBe('');
    expect(sent.sort).toHaveLength(1);
  });

  it('explains what runs on the loaded rows, in the locale or in your words', () => {
    const host = frame();
    wrapServerData<Row>(
      { operations: { sort: false, filter: false }, load: never },
      host,
      () => 'es',
    );
    expect(host.querySelector('[role=note]')!.textContent).toContain(
      'El orden',
    );
    expect(host.querySelector('[role=note]')!.textContent).toContain('filtros');
    const own = frame();
    wrapServerData<Row>(
      {
        operations: { filter: false },
        notes: { filter: 'Local filter' },
        load: never,
      },
      own,
      () => 'en',
    );
    expect(own.querySelector('.wg-server-note')!.textContent).toBe(
      'Local filter',
    );
    const none = frame();
    wrapServerData<Row>(
      { operations: { sort: true }, load: never },
      none,
      () => 'en',
    );
    expect(none.querySelector('.wg-server-note')).toBeNull();
  });
});

describe('request diagnostics (GRID-A04-F26)', () => {
  it('counts requests, failures and cancelled ones', async () => {
    const host = frame();
    let fail = false;
    const wrapped = wrapServerData<Row>(
      {
        diagnostics: true,
        load: () =>
          fail
            ? Promise.reject(new Error('boom'))
            : Promise.resolve({ rows: [], totalCount: 0 }),
      },
      host,
      () => 'en',
    );
    await wrapped.data.load(request());
    fail = true;
    await wrapped.data.load(request()).catch(() => {});
    const control = new AbortController();
    control.abort();
    await wrapped.data.load(request(control.signal)).catch(() => {});
    const panel = host.querySelector('.wg-server-diagnostics')!;
    const read = (name: string) =>
      [...panel.querySelectorAll('dt')].find((dt) => dt.textContent === name)!
        .nextElementSibling!.textContent;
    expect(read('Requests')).toBe('3');
    expect(read('Failed')).toBe('1');
    expect(read('Running')).toBe('0');
    expect(read('Cancelled')).toBe('1');
    wrapped.destroy();
    expect(host.querySelector('.wg-server-diagnostics')).toBeNull();
  });
});

describe('retained rows (GRID-A04-F28)', () => {
  it('marks the frame stale only after the first load, while the next one runs', async () => {
    const host = frame();
    const gates = [deferred(), deferred()];
    let n = 0;
    const wrapped = wrapServerData<Row>(
      { retainRows: true, load: () => gates[n++]!.promise },
      host,
      () => 'en',
    );
    const first = wrapped.data.load(request());
    expect(host.classList.contains('wg-stale')).toBe(false);
    gates[0]!.done();
    await first;
    expect(host.classList.contains('wg-retain')).toBe(true);
    const second = wrapped.data.load(request());
    await vi.waitFor(() =>
      expect(host.classList.contains('wg-stale')).toBe(true),
    );
    gates[1]!.done();
    await second;
    expect(host.classList.contains('wg-stale')).toBe(false);
  });
});

describe('stream sequencing and backpressure (GRID-A04-F22, F23, F24)', () => {
  const stream = (data: Partial<WarGridServerData<Row>>) => {
    const batches: WarGridServerChange<Row>[][] = [];
    let push!: (change: WarGridServerChange<Row>) => void;
    let resume!: { lastSeq: () => number | undefined };
    const close = openStream<Row>(
      {
        flushMs: 5,
        load: never,
        subscribe: (p, r) => {
          push = p;
          resume = r;
        },
        ...data,
      },
      (batch) => batches.push([...batch]),
    );
    return {
      batches,
      push: (c: WarGridServerChange<Row>) => push(c),
      resume: () => resume,
      close,
    };
  };
  const row = (id: number, name = 'x'): Row => ({ id, name });

  it('batches the pushes of one flush into one call', async () => {
    const s = stream({});
    s.push({ update: [row(1)] });
    s.push({ update: [row(2)] });
    await vi.waitFor(() => expect(s.batches).toHaveLength(1));
    expect(s.batches[0]).toHaveLength(2);
    s.close();
  });

  it('coalesces updates of one row so the last version wins', () => {
    const merged = mergeChanges<Row>(
      [row(1, 'old')],
      [{ update: [row(1, 'mid')] }, { update: [row(1, 'new')] }],
      (r) => String(r.id),
    );
    expect(merged.rows[0]!.name).toBe('new');
    expect(merged.shifted).toBe(false);
  });

  it('loads again when too many pushes pile up', async () => {
    const s = stream({ maxPending: 2 });
    for (let i = 0; i < 5; i++) s.push({ update: [row(i)] });
    await vi.waitFor(() => expect(s.batches).toHaveLength(1));
    expect(s.batches[0]).toEqual([{ refresh: true }]);
    s.close();
  });

  it('asks to load again after a gap in the sequence and drops repeats', async () => {
    const s = stream({});
    s.push({ seq: 1, update: [row(1)] });
    s.push({ seq: 1, update: [row(9)] });
    s.push({ seq: 4, update: [row(2)] });
    await vi.waitFor(() => expect(s.batches).toHaveLength(1));
    const flat = s.batches[0]!;
    expect(flat.map((c) => c.refresh ?? c.seq)).toEqual([1, true, 4]);
    expect(s.resume().lastSeq()).toBe(4);
    s.close();
  });
});

describe('<war-grid> with server options', () => {
  const rows: Row[] = Array.from({ length: 12 }, (_, i) => ({
    id: i,
    name: `row ${i}`,
  }));
  const make = (data: Partial<WarGridServerData<Row>>) => {
    defineWarGrid();
    const grid = document.createElement('war-grid') as WarGridElement<Row>;
    grid.columns = [{ id: 'name', field: 'name', header: 'Name' }];
    grid.gridOptions = { getRowId: (row) => String(row.id) };
    grid.serverData = {
      pageSize: 5,
      debounceMs: 0,
      load: ({ pageIndex, pageSize }) =>
        Promise.resolve({
          rows: rows.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize),
          totalCount: rows.length,
        }),
      ...data,
    };
    document.body.append(grid);
    return grid;
  };

  it('shows the diagnostics panel and the note inside the grid, and removes them', async () => {
    const grid = make({ diagnostics: true, operations: { filter: false } });
    await vi.waitFor(() => expect(grid.serverState?.loading).toBe(false));
    expect(grid.querySelector('.wg-server-note')).not.toBeNull();
    expect(grid.querySelector('.wg-server-diagnostics dd')!.textContent).toBe(
      '1',
    );
    grid.serverData = undefined;
    expect(grid.querySelector('.wg-server-diagnostics')).toBeNull();
  });

  it('keeps a rolling buffer of the newest rows in infinite mode', async () => {
    let push!: (change: WarGridServerChange<Row>) => void;
    const grid = make({
      mode: 'infinite',
      blockSize: 5,
      addAt: 'end',
      rollingBuffer: 6,
      flushMs: 5,
      subscribe: (p) => {
        push = p;
      },
    });
    await vi.waitFor(() =>
      expect(grid.api!.getVisibleRows().length).toBeGreaterThan(0),
    );
    push({ add: [20, 21, 22, 23].map((id) => ({ id, name: `new ${id}` })) });
    await vi.waitFor(() =>
      expect(grid.api!.getVisibleRows().at(-1)!.name).toBe('new 23'),
    );
    const names = grid.api!.getVisibleRows().map((r) => r.name);
    expect(names).toHaveLength(6);
    expect(names.slice(-4)).toEqual(['new 20', 'new 21', 'new 22', 'new 23']);
    expect(names[0]).toBe('row 10');
  });
});

describe('selection across unloaded rows (GRID-A04-F21)', () => {
  it('keeps selected ids whose block is not in memory', async () => {
    defineWarGrid();
    const grid = document.createElement('war-grid') as WarGridElement<Row>;
    grid.columns = [{ id: 'name', field: 'name', header: 'Name' }];
    grid.gridOptions = { getRowId: (row) => String(row.id) };
    grid.selectionMode = 'multiple';
    grid.serverData = {
      mode: 'window',
      blockSize: 20,
      load: ({ pageIndex, pageSize }) =>
        Promise.resolve({
          rows: Array.from({ length: pageSize }, (_, i) => ({
            id: pageIndex * pageSize + i,
            name: `row ${pageIndex * pageSize + i}`,
          })),
          totalCount: 10000,
        }),
    };
    document.body.append(grid);
    await vi.waitFor(() => expect(grid.serverState?.loading).toBe(false));
    grid.api!.selectRows(['3', '5000']);
    expect(grid.api!.getSelection()).toMatchObject({
      inclusive: true,
      ids: ['3', '5000'],
    });
    expect(grid.api!.getSelectedCount()).toBe(2);
    grid.api!.deselectRows(['3']);
    expect(grid.api!.getSelection()).toMatchObject({ ids: ['5000'] });
    // Select all names every row of the query, loaded or not, except the ones taken out.
    grid.api!.selectAll();
    grid.api!.deselectRows(['7']);
    expect(grid.api!.getSelection()).toMatchObject({
      inclusive: false,
      except: ['7'],
    });
  });
});
