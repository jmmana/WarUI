import { describe, expect, it, vi } from 'vitest';
import { createGrid } from '../create-grid.js';
import {
  fileStoreBridge,
  memoryBackend,
  opfsBackend,
  type ColumnStoreBackend,
} from './backends.js';
import {
  columnStoreSource,
  openColumnStore,
  type ColumnStore,
} from './column-store.js';
import { ColumnStoreError, type ColumnStoreColumn } from './page-codec.js';

const columns: readonly ColumnStoreColumn[] = [
  { id: 'id', type: 'i32' },
  { id: 'amount', type: 'f64' },
  { id: 'category', type: 'text' },
];

const row = (i: number) => ({
  id: i,
  amount: i % 7 === 0 ? null : Math.round(i * 137.31) / 100,
  category: i % 5 === 0 ? null : `cat-${i % 3}`,
});
const rowsFor = (start: number, count: number) =>
  Array.from({ length: count }, (_, i) => row(start + i));

/** Wraps a backend: counts calls, can fail writes and observe every read. */
function faulty(
  inner: ColumnStoreBackend,
  hooks: {
    failWrite?: (path: string, calls: number) => Error | undefined;
    onRead?: (path: string) => void;
  } = {},
): ColumnStoreBackend & { writes: string[] } {
  const writes: string[] = [];
  return {
    kind: inner.kind,
    persistent: inner.persistent,
    writes,
    read(path) {
      hooks.onRead?.(path);
      return inner.read(path);
    },
    async write(path, bytes) {
      writes.push(path);
      const failure = hooks.failWrite?.(path, writes.length);
      if (failure) throw failure;
      await inner.write(path, bytes);
    },
    remove: (path) => inner.remove(path),
    list: (prefix) => inner.list(prefix),
  };
}

async function filled(
  backend: ColumnStoreBackend,
  rows = 100,
  options: { maxResidentBytes?: number; pageRows?: number } = {},
): Promise<ColumnStore> {
  const store = await openColumnStore({
    name: 'tx',
    backend,
    columns,
    pageRows: options.pageRows ?? 10,
    maxResidentBytes: options.maxResidentBytes ?? 1_000,
  });
  store.append(rowsFor(0, rows));
  await store.commit();
  return store;
}

describe('GRID-A01-F29 disk-paged column storage', () => {
  it('jumping back to an evicted page restores the same record values', async () => {
    const store = await filled(memoryBackend(), 200, { maxResidentBytes: 300 });
    const first = await store.readRows(0, 10);
    expect(first).toEqual(rowsFor(0, 10));
    expect(store.isResident(0)).toBe(true);
    await store.readRows(190, 10);
    expect(store.isResident(0)).toBe(false);
    const loads = store.getStorageStats().loads;
    const again = await store.readRows(0, 10);
    expect(again).toEqual(first);
    expect(store.getStorageStats().loads).toBeGreaterThan(loads);
    expect(store.getStorageStats().evictions).toBeGreaterThan(0);
  });

  it('reads and evictions keep resident page bytes within the configured limit', async () => {
    const seen: number[] = [];
    const ref: { store?: ColumnStore } = {};
    const backend = faulty(memoryBackend(), {
      onRead: () => {
        if (ref.store) seen.push(ref.store.getStorageStats().residentBytes);
      },
    });
    const store = await filled(backend, 500, { maxResidentBytes: 400 });
    ref.store = store;
    let seed = 7;
    const reads: Promise<unknown>[] = [];
    for (let i = 0; i < 40; i++) {
      seed = (seed * 48271) % 2147483647;
      reads.push(store.readRows(seed % 480, 1 + (seed % 25)));
      if (i % 4 === 3) await Promise.all(reads.splice(0));
      expect(store.getStorageStats().residentBytes).toBeLessThanOrEqual(400);
    }
    await Promise.all(reads);
    expect(seen.length).toBeGreaterThan(10);
    expect(Math.max(...seen)).toBeLessThanOrEqual(400);
    expect(store.getStorageStats().residentBytes).toBeLessThanOrEqual(400);
    // A read spanning more bytes than the budget still returns every value.
    expect(await store.readRows(0, 500)).toEqual(rowsFor(0, 500));
    expect(store.getStorageStats().residentBytes).toBeLessThanOrEqual(400);
  });

  it('a failed write leaves the previous committed manifest readable after reopening', async () => {
    const shared = memoryBackend();
    let fail = false;
    const backend = faulty(shared, {
      failWrite: (path) =>
        fail && path.includes('manifest') ? new Error('disk error') : undefined,
    });
    const onStorageError = vi.fn();
    const store = await openColumnStore({
      name: 'tx',
      backend,
      columns,
      pageRows: 10,
      maxResidentBytes: 1_000,
      onStorageError,
    });
    store.append(rowsFor(0, 25));
    expect(await store.commit()).toBe(1);
    fail = true;
    store.append(rowsFor(25, 10));
    const error = await store.commit().then(
      () => undefined,
      (e: unknown) => e,
    );
    expect(error).toBeInstanceOf(ColumnStoreError);
    expect((error as ColumnStoreError).code).toBe('write-failed');
    expect(onStorageError).toHaveBeenCalledWith(error);
    expect(store.getStorageStats()).toMatchObject({
      committedVersion: 1,
      rowCount: 25,
      pendingRows: 10,
      failedWrites: 1,
    });
    const reopened = await openColumnStore({
      name: 'tx',
      backend: shared,
      maxResidentBytes: 1_000,
    });
    expect(reopened.getStorageStats().committedVersion).toBe(1);
    expect(await reopened.readRows(0, 100)).toEqual(rowsFor(0, 25));
  });

  it('reports quota exhaustion, keeps the last commit and succeeds on retry', async () => {
    const shared = memoryBackend();
    let full = false;
    const backend = faulty(shared, {
      failWrite: () =>
        full
          ? new DOMException('No space left', 'QuotaExceededError')
          : undefined,
    });
    const onStorageError = vi.fn();
    const store = await openColumnStore({
      name: 'q',
      backend,
      columns,
      pageRows: 10,
      maxResidentBytes: 1_000,
      onStorageError,
    });
    store.append(rowsFor(0, 10));
    await store.commit();
    full = true;
    store.append(rowsFor(10, 10));
    await expect(store.commit()).rejects.toMatchObject({ code: 'quota' });
    expect(onStorageError.mock.calls[0]?.[0]).toMatchObject({ code: 'quota' });
    const reopened = await openColumnStore({
      name: 'q',
      backend: shared,
      maxResidentBytes: 1_000,
    });
    expect(reopened.getRowCount()).toBe(10);
    full = false;
    expect(await store.commit()).toBe(2);
    expect(await store.readRows(0, 20)).toEqual(rowsFor(0, 20));
  });

  it('falls back to memory when persistence is disabled', async () => {
    const onStorageError = vi.fn();
    const store = await openColumnStore({
      name: 'auto',
      backend: 'auto',
      columns,
      maxResidentBytes: 1_000,
      onStorageError,
    });
    expect(onStorageError).toHaveBeenCalledTimes(1);
    expect(onStorageError.mock.calls[0]?.[0]).toMatchObject({
      code: 'persistence-unavailable',
    });
    expect(store.getStorageStats()).toMatchObject({
      backend: 'memory',
      persistent: false,
    });
    store.append(rowsFor(0, 3));
    await store.commit();
    expect(await store.readRows(0, 3)).toEqual(rowsFor(0, 3));
    await expect(
      opfsBackend({
        getRoot: () => Promise.reject(new Error('SecurityError')),
      }),
    ).rejects.toMatchObject({ code: 'persistence-unavailable' });
  });

  it('serves a page larger than the budget without caching it', async () => {
    const store = await filled(memoryBackend(), 100, {
      pageRows: 50,
      maxResidentBytes: 64,
    });
    expect(await store.readRows(40, 20)).toEqual(rowsFor(40, 20));
    const stats = store.getStorageStats();
    expect(stats.uncachedReads).toBeGreaterThan(0);
    expect(stats.residentBytes).toBeLessThanOrEqual(64);
    expect(store.isResident(40)).toBe(false);
  });

  it('round-trips every column type, nulls and appends to a partial page', async () => {
    const backend = memoryBackend();
    const store = await filled(backend, 15);
    store.append(rowsFor(15, 12));
    expect(await store.commit()).toBe(2);
    expect(await store.readRows(0, 27)).toEqual(rowsFor(0, 27));
    expect(store.getStorageStats().totalPages).toBe(3);
    expect(() => store.append([{ id: 1.5, amount: 1, category: 'x' }])).toThrow(
      ColumnStoreError,
    );
    expect(() =>
      store.append([{ id: 1, amount: Number.NaN, category: 'x' }]),
    ).toThrow(/amount/);
    // Older versions beyond keepVersions are cleaned up.
    store.append(rowsFor(27, 1));
    await store.commit();
    store.append(rowsFor(28, 1));
    await store.commit();
    // Cleanup is best effort and runs after the commit resolves.
    await vi.waitFor(async () =>
      expect(await backend.list('tx/manifest-')).toHaveLength(2),
    );
    const reopened = await openColumnStore({
      name: 'tx',
      backend,
      maxResidentBytes: 1_000,
    });
    expect(await reopened.readRows(0, 29)).toEqual(rowsFor(0, 29));
  });

  it('skips a garbled newest manifest and detects a corrupt page', async () => {
    const backend = memoryBackend();
    await filled(backend, 20);
    await backend.write(
      'tx/manifest-00000009.json',
      new TextEncoder().encode('{"format":'),
    );
    const onStorageError = vi.fn();
    const store = await openColumnStore({
      name: 'tx',
      backend,
      maxResidentBytes: 1_000,
      onStorageError,
    });
    expect(onStorageError.mock.calls[0]?.[0]).toMatchObject({
      code: 'corrupt-manifest',
    });
    expect(store.getRowCount()).toBe(20);
    const page = (await backend.list('tx/pages/c1-p0'))[0] ?? '';
    const bytes = (await backend.read(page)) ?? new Uint8Array();
    bytes[bytes.length - 1] = (bytes[bytes.length - 1] ?? 0) ^ 0xff;
    await backend.write(page, bytes);
    await expect(store.readRows(0, 5)).rejects.toMatchObject({
      code: 'corrupt-page',
    });
  });

  it('shrinks the budget immediately, honours abort signals and closes', async () => {
    const store = await filled(memoryBackend(), 100, {
      maxResidentBytes: 2_000,
    });
    await store.readRows(0, 100);
    expect(store.getStorageStats().residentPages).toBeGreaterThan(5);
    store.setMaxResidentBytes(200);
    expect(store.getStorageStats().residentBytes).toBeLessThanOrEqual(200);
    expect(() => store.setMaxResidentBytes(0)).toThrow(ColumnStoreError);
    const controller = new AbortController();
    controller.abort();
    await expect(
      store.readRows(0, 10, { signal: controller.signal }),
    ).rejects.toBeDefined();
    store.close();
    expect(store.getStorageStats().residentBytes).toBe(0);
    await expect(store.readRows(0, 1)).rejects.toMatchObject({
      code: 'closed',
    });
    expect(() => store.append([row(1)])).toThrow(/closed/);
  });

  it('validates options and bridges', async () => {
    await expect(
      openColumnStore({
        name: '',
        backend: memoryBackend(),
        maxResidentBytes: 1,
      }),
    ).rejects.toMatchObject({ code: 'invalid-option' });
    await expect(
      openColumnStore({
        name: 'x',
        backend: memoryBackend(),
        maxResidentBytes: 1,
      }),
    ).rejects.toThrow(/columns are required/);
    expect(() =>
      fileStoreBridge({} as Parameters<typeof fileStoreBridge>[0]),
    ).toThrow(ColumnStoreError);
    const inner = memoryBackend();
    const bridge = fileStoreBridge({
      read: (p) => inner.read(p),
      write: (p, b) => inner.write(p, b),
      remove: (p) => inner.remove(p),
      list: (p) => inner.list(p),
    });
    const store = await filled(bridge, 12);
    expect(store.getStorageStats()).toMatchObject({
      backend: 'bridge',
      persistent: true,
    });
  });

  it('feeds a remote grid window through columnStoreSource', async () => {
    const store = await filled(memoryBackend(), 60);
    const api = createGrid<Readonly<Record<string, unknown>>>({
      rows: [],
      columns: [
        { id: 'id', field: 'id' },
        { id: 'amount', field: 'amount' },
      ],
      rowModel: 'remote',
      remoteSource: columnStoreSource(store),
    });
    api.requestWindow(20, 30);
    await vi.waitFor(() => expect(api.getRemoteRow(29)).toBeDefined());
    expect(api.getRemoteRow(20)).toEqual(row(20));
    expect(api.getTotalCount()).toBe(60);
    api.dispose();
  });
});

/** Minimal OPFS directory handle mock. */
function fakeOpfs(options: { quotaBytes?: number } = {}) {
  const files = new Map<string, Uint8Array>();
  let used = 0;
  const dir = (prefix: string): unknown => ({
    getDirectoryHandle: (name: string) =>
      Promise.resolve(dir(`${prefix}${name}/`)),
    getFileHandle(name: string, opts?: { create?: boolean }) {
      const path = `${prefix}${name}`;
      if (!files.has(path) && !opts?.create)
        return Promise.reject(new DOMException('missing', 'NotFoundError'));
      return Promise.resolve({
        getFile: () => {
          const bytes = files.get(path);
          return bytes
            ? Promise.resolve({
                arrayBuffer: () => Promise.resolve(bytes.slice().buffer),
              })
            : Promise.reject(new DOMException('missing', 'NotFoundError'));
        },
        createWritable: () => {
          let staged = new Uint8Array();
          return Promise.resolve({
            write(data: Uint8Array) {
              if (
                options.quotaBytes !== undefined &&
                used + data.length > options.quotaBytes
              )
                return Promise.reject(
                  new DOMException('full', 'QuotaExceededError'),
                );
              staged = data.slice();
              return Promise.resolve();
            },
            close() {
              used += staged.length;
              files.set(path, staged);
              return Promise.resolve();
            },
            abort: () => Promise.resolve(),
          });
        },
      });
    },
    removeEntry(name: string) {
      if (!files.delete(`${prefix}${name}`))
        return Promise.reject(new DOMException('missing', 'NotFoundError'));
      return Promise.resolve();
    },
    async *keys() {
      for (const path of files.keys()) {
        if (!path.startsWith(prefix)) continue;
        const rest = path.slice(prefix.length);
        if (!rest.includes('/')) yield rest;
      }
      await Promise.resolve();
    },
  });
  return { root: dir('') as FileSystemDirectoryHandle, files };
}

describe('opfsBackend', () => {
  it('writes, lists, reads and removes nested files', async () => {
    const { root } = fakeOpfs();
    const backend = await opfsBackend({ getRoot: () => Promise.resolve(root) });
    expect(backend).toMatchObject({ kind: 'opfs', persistent: true });
    await backend.write('a/b/one.bin', new Uint8Array([1, 2]));
    await backend.write('a/b/two.bin', new Uint8Array([3]));
    expect(await backend.list('a/b/o')).toEqual(['a/b/one.bin']);
    expect(await backend.read('a/b/one.bin')).toEqual(new Uint8Array([1, 2]));
    expect(await backend.read('a/b/none.bin')).toBeUndefined();
    await backend.remove('a/b/one.bin');
    await backend.remove('a/b/one.bin');
    expect(await backend.list('a/b/')).toEqual(['a/b/two.bin']);
  });

  it('maps QuotaExceededError to the quota code and stores pages through OPFS', async () => {
    const { root } = fakeOpfs({ quotaBytes: 1_500 });
    const backend = await opfsBackend({ getRoot: () => Promise.resolve(root) });
    await expect(
      backend.write('big.bin', new Uint8Array(2_000)),
    ).rejects.toMatchObject({ code: 'quota' });
    const store = await filled(backend, 20);
    expect(await store.readRows(0, 20)).toEqual(rowsFor(0, 20));
  });
});
