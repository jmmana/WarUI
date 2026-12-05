import type { RemoteSource } from '../remote.js';
import {
  type ColumnStoreBackend,
  mapWriteError,
  memoryBackend,
  opfsBackend,
} from './backends.js';
import {
  checksum,
  type ColumnStoreColumn,
  ColumnStoreError,
  decodePage,
  encodePage,
  type PageValue,
} from './page-codec.js';

export interface ColumnStoreOptions {
  readonly name: string;
  readonly backend?: ColumnStoreBackend | 'auto';
  readonly columns?: readonly ColumnStoreColumn[];
  readonly pageRows?: number;
  readonly maxResidentBytes: number;
  readonly keepVersions?: number;
  readonly onStorageError?: (error: ColumnStoreError) => void;
}

export interface StorageStats {
  readonly backend: 'opfs' | 'memory' | 'bridge';
  readonly persistent: boolean;
  readonly committedVersion: number;
  readonly rowCount: number;
  readonly pageRows: number;
  readonly totalPages: number;
  readonly residentPages: number;
  readonly residentBytes: number;
  readonly maxResidentBytes: number;
  readonly pendingRows: number;
  readonly loads: number;
  readonly evictions: number;
  readonly uncachedReads: number;
  readonly writes: number;
  readonly failedWrites: number;
}

type Row = Readonly<Record<string, unknown>>;

export interface ColumnStore {
  getColumns(): readonly ColumnStoreColumn[];
  getRowCount(): number;
  append(rows: readonly Row[]): void;
  commit(): Promise<number>;
  readRows(
    start: number,
    count: number,
    options?: { signal?: AbortSignal },
  ): Promise<readonly Row[]>;
  isResident(row: number): boolean;
  getStorageStats(): StorageStats;
  setMaxResidentBytes(bytes: number): void;
  close(): void;
}

interface PageEntry {
  path: string;
  rows: number;
  bytes: number;
  checksum: number;
}
interface Manifest {
  format: 'warui-column-store';
  formatVersion: 1;
  version: number;
  rowCount: number;
  pageRows: number;
  columns: ColumnStoreColumn[];
  pages: PageEntry[][];
}

const manifestPath = (name: string, version: number) =>
  `${name}/manifest-${String(version).padStart(8, '0')}.json`;
const invalid = (message: string) =>
  new ColumnStoreError('invalid-option', message);

function parseManifest(bytes: Uint8Array, path: string): Manifest {
  const bad = () =>
    new ColumnStoreError('corrupt-manifest', `Manifest ${path} is not valid.`, {
      path,
    });
  let m: Manifest;
  try {
    m = JSON.parse(new TextDecoder().decode(bytes)) as Manifest;
  } catch {
    throw bad();
  }
  const isNum = (n: unknown) => Number.isSafeInteger(n) && (n as number) >= 0;
  if (
    !m ||
    m.format !== 'warui-column-store' ||
    m.formatVersion !== 1 ||
    !isNum(m.version) ||
    !isNum(m.rowCount) ||
    !isNum(m.pageRows) ||
    m.pageRows < 1 ||
    !Array.isArray(m.columns) ||
    !Array.isArray(m.pages) ||
    m.pages.length !== m.columns.length ||
    !m.columns.every(
      (c) =>
        typeof c?.id === 'string' && ['f64', 'i32', 'text'].includes(c.type),
    ) ||
    !m.pages.every(
      (col) =>
        Array.isArray(col) &&
        col.length === Math.ceil(m.rowCount / m.pageRows) &&
        col.every(
          (p) =>
            typeof p?.path === 'string' &&
            isNum(p.rows) &&
            isNum(p.bytes) &&
            isNum(p.checksum),
        ),
    )
  ) {
    throw bad();
  }
  return m;
}

function validateValue(type: ColumnStoreColumn['type'], v: unknown): boolean {
  if (v === null) return true;
  if (type === 'f64') return typeof v === 'number' && Number.isFinite(v);
  if (type === 'i32')
    return (
      typeof v === 'number' &&
      Number.isSafeInteger(v) &&
      v >= -2147483648 &&
      v <= 2147483647
    );
  return typeof v === 'string';
}

export async function openColumnStore(
  options: ColumnStoreOptions,
): Promise<ColumnStore> {
  const { name } = options;
  if (typeof name !== 'string' || !name || name.includes('..'))
    throw invalid('name must be non-empty and contain no "..".');
  if (
    !(options.maxResidentBytes > 0) ||
    !Number.isFinite(options.maxResidentBytes)
  )
    throw invalid('maxResidentBytes must be a positive finite number.');
  const pageRowsOpt = options.pageRows ?? 1024;
  if (!Number.isSafeInteger(pageRowsOpt) || pageRowsOpt < 1)
    throw invalid('pageRows must be a positive safe integer.');
  const keepVersions = options.keepVersions ?? 2;
  if (!Number.isSafeInteger(keepVersions) || keepVersions < 1)
    throw invalid('keepVersions must be at least 1.');
  let maxBytes = options.maxResidentBytes;

  const report = (error: ColumnStoreError) => {
    try {
      options.onStorageError?.(error);
    } catch {
      /* host callback errors never break the store */
    }
  };

  let backend: ColumnStoreBackend;
  if (options.backend && options.backend !== 'auto') backend = options.backend;
  else {
    try {
      backend = await opfsBackend();
    } catch (error) {
      if (
        !(error instanceof ColumnStoreError) ||
        error.code !== 'persistence-unavailable'
      )
        throw error;
      backend = memoryBackend();
      report(error);
    }
  }

  // Open: newest valid manifest wins.
  let manifest: Manifest | undefined;
  const found = [...(await backend.list(`${name}/manifest-`))].sort().reverse();
  for (const path of found) {
    try {
      const bytes = await backend.read(path);
      if (!bytes) continue;
      manifest = parseManifest(bytes, path);
      break;
    } catch (error) {
      report(
        error instanceof ColumnStoreError
          ? error
          : new ColumnStoreError(
              'corrupt-manifest',
              `Manifest ${path} could not be read.`,
              { path, cause: error },
            ),
      );
    }
  }
  let columns: readonly ColumnStoreColumn[];
  if (manifest) columns = manifest.columns;
  else {
    if (!options.columns?.length)
      throw invalid('columns are required when no committed manifest exists.');
    columns = options.columns.map((c) => ({ id: c.id, type: c.type }));
    if (new Set(columns.map((c) => c.id)).size !== columns.length)
      throw invalid('column ids must be unique.');
    if (!columns.every((c) => ['f64', 'i32', 'text'].includes(c.type)))
      throw invalid('unknown column type.');
  }
  const pageRows = manifest?.pageRows ?? pageRowsOpt;
  let version = manifest?.version ?? 0;
  let rowCount = manifest?.rowCount ?? 0;
  let pages: PageEntry[][] = manifest?.pages ?? columns.map(() => []);

  let closed = false;
  const stats = {
    loads: 0,
    evictions: 0,
    uncachedReads: 0,
    writes: 0,
    failedWrites: 0,
  };
  const cache = new Map<string, Uint8Array>();
  const inflight = new Map<string, Promise<Uint8Array>>();
  let residentBytes = 0;
  let pending: Row[] = [];

  const assertOpen = () => {
    if (closed)
      throw new ColumnStoreError('closed', 'The column store is closed.');
  };
  const evictUntil = (limit: number) => {
    for (const [path, bytes] of cache) {
      if (residentBytes <= limit) break;
      cache.delete(path);
      residentBytes -= bytes.length;
      stats.evictions++;
    }
  };
  const writeFile = async (path: string, bytes: Uint8Array) => {
    try {
      await backend.write(path, bytes);
      stats.writes++;
    } catch (error) {
      stats.failedWrites++;
      throw mapWriteError(error, path);
    }
  };

  const loadBytes = (entry: PageEntry): Promise<Uint8Array> => {
    const cached = cache.get(entry.path);
    if (cached) {
      cache.delete(entry.path);
      cache.set(entry.path, cached);
      return Promise.resolve(cached);
    }
    const existing = inflight.get(entry.path);
    if (existing) return existing;
    const task = (async () => {
      stats.loads++;
      let bytes: Uint8Array | undefined;
      try {
        bytes = await backend.read(entry.path);
      } catch (error) {
        throw error instanceof ColumnStoreError
          ? error
          : new ColumnStoreError(
              'read-failed',
              `Reading ${entry.path} failed.`,
              { path: entry.path, cause: error },
            );
      }
      if (
        !bytes ||
        bytes.length !== entry.bytes ||
        checksum(bytes) !== entry.checksum
      ) {
        throw new ColumnStoreError(
          'corrupt-page',
          `Page ${entry.path} is missing or fails its checksum.`,
          { path: entry.path },
        );
      }
      if (closed) return bytes;
      if (bytes.length > maxBytes) stats.uncachedReads++;
      else {
        evictUntil(maxBytes - bytes.length);
        cache.set(entry.path, bytes);
        residentBytes += bytes.length;
      }
      return bytes;
    })();
    inflight.set(entry.path, task);
    const done = () => void inflight.delete(entry.path);
    task.then(done, done);
    return task;
  };

  const pageValues = async (
    col: number,
    page: number,
  ): Promise<PageValue[]> => {
    const entry = (pages[col] as PageEntry[])[page] as PageEntry;
    try {
      return decodePage(
        (columns[col] as ColumnStoreColumn).type,
        await loadBytes(entry),
        entry.path,
      );
    } catch (error) {
      if (error instanceof ColumnStoreError) {
        if (error.code !== 'closed') report(error);
        throw error;
      }
      throw error;
    }
  };

  const doCommit = async (): Promise<number> => {
    assertOpen();
    const batch = pending.slice();
    if (!batch.length) return version;
    const newVersion = version + 1;
    const startPage = Math.floor(rowCount / pageRows);
    const keptRows = rowCount - startPage * pageRows;
    const totalRows = startPage * pageRows + keptRows + batch.length;
    const newPages: PageEntry[][] = [];
    try {
      for (let c = 0; c < columns.length; c++) {
        const col = columns[c] as ColumnStoreColumn;
        const values: PageValue[] = keptRows
          ? await pageValues(c, startPage)
          : [];
        for (const row of batch)
          values.push((row[col.id] ?? null) as PageValue);
        const entries = (pages[c] as PageEntry[]).slice(0, startPage);
        for (let p = startPage; p * pageRows < totalRows; p++) {
          const bytes = encodePage(
            col.type,
            values.slice(
              (p - startPage) * pageRows,
              (p - startPage + 1) * pageRows,
            ),
          );
          const path = `${name}/pages/c${c}-p${p}-v${newVersion}.bin`;
          await writeFile(path, bytes);
          entries.push({
            path,
            rows: new DataView(bytes.buffer).getUint32(0, true),
            bytes: bytes.length,
            checksum: checksum(bytes),
          });
        }
        newPages.push(entries);
      }
      const next: Manifest = {
        format: 'warui-column-store',
        formatVersion: 1,
        version: newVersion,
        rowCount: totalRows,
        pageRows,
        columns: [...columns],
        pages: newPages,
      };
      await writeFile(
        manifestPath(name, newVersion),
        new TextEncoder().encode(JSON.stringify(next)),
      );
    } catch (error) {
      const err =
        error instanceof ColumnStoreError ? error : mapWriteError(error, name);
      report(err);
      throw err;
    }
    version = newVersion;
    rowCount = totalRows;
    pages = newPages;
    pending = pending.slice(batch.length);
    const live = new Set(newPages.flat().map((p) => p.path));
    for (const [path, bytes] of cache) {
      if (!live.has(path)) {
        cache.delete(path);
        residentBytes -= bytes.length;
      }
    }
    cleaning = cleanup();
    return version;
  };

  const cleanup = async () => {
    try {
      const keepFrom = version - keepVersions + 1;
      const all = await backend.list(`${name}/manifest-`);
      const referenced = new Set<string>();
      let complete = true;
      for (const path of all) {
        const v = Number(/manifest-(\d+)\.json$/.exec(path)?.[1]);
        if (v >= keepFrom) {
          try {
            const bytes = await backend.read(path);
            if (!bytes) throw new Error('missing');
            for (const p of parseManifest(bytes, path).pages.flat())
              referenced.add(p.path);
          } catch {
            complete = false;
          }
        }
      }
      for (const path of all) {
        if (Number(/manifest-(\d+)\.json$/.exec(path)?.[1]) < keepFrom)
          await backend.remove(path);
      }
      if (complete) {
        for (const path of await backend.list(`${name}/pages/`)) {
          if (!referenced.has(path)) await backend.remove(path);
        }
      }
    } catch {
      /* cleanup is best effort */
    }
  };

  // Cleanup must finish before the next commit writes pages, or it could delete them.
  let cleaning: Promise<void> = Promise.resolve();
  let chain: Promise<unknown> = Promise.resolve();
  const abortReason = (signal: AbortSignal): unknown =>
    (signal.reason as unknown) ??
    new DOMException('The read was aborted.', 'AbortError');

  const store: ColumnStore = {
    getColumns: () => columns,
    getRowCount: () => rowCount,
    append(rows) {
      assertOpen();
      const staged: Row[] = [];
      rows.forEach((row, i) => {
        for (const col of columns) {
          const v = row[col.id] ?? null;
          if (!validateValue(col.type, v)) {
            throw invalid(
              `Row ${i} column "${col.id}" is not a valid ${col.type} value.`,
            );
          }
        }
        staged.push(row);
      });
      pending.push(...staged);
    },
    commit() {
      const run = chain.then(doCommit, doCommit);
      chain = run.then(
        () => cleaning,
        () => undefined,
      );
      return run;
    },
    async readRows(start, count, readOptions) {
      assertOpen();
      const s = Math.max(0, Math.floor(start));
      const e = Math.min(rowCount, s + Math.max(0, Math.floor(count)));
      const out: Record<string, unknown>[] = [];
      for (let i = s; i < e; i++) out.push({});
      if (e <= s) return out;
      const signal = readOptions?.signal;
      for (let p = Math.floor(s / pageRows); p * pageRows < e; p++) {
        const from = Math.max(s, p * pageRows);
        const to = Math.min(e, (p + 1) * pageRows);
        for (let c = 0; c < columns.length; c++) {
          if (signal?.aborted) throw abortReason(signal);
          assertOpen();
          const values = await pageValues(c, p);
          const id = (columns[c] as ColumnStoreColumn).id;
          for (let r = from; r < to; r++)
            (out[r - s] as Record<string, unknown>)[id] =
              values[r - p * pageRows] ?? null;
        }
      }
      return out;
    },
    isResident(row) {
      if (closed || !Number.isInteger(row) || row < 0 || row >= rowCount)
        return false;
      const p = Math.floor(row / pageRows);
      return pages.every((col) => cache.has((col[p] as PageEntry).path));
    },
    getStorageStats: () => ({
      backend: backend.kind,
      persistent: backend.persistent,
      committedVersion: version,
      rowCount,
      pageRows,
      totalPages: Math.ceil(rowCount / pageRows),
      residentPages: cache.size,
      residentBytes,
      maxResidentBytes: maxBytes,
      pendingRows: pending.length,
      ...stats,
    }),
    setMaxResidentBytes(bytes) {
      assertOpen();
      if (!(bytes > 0) || !Number.isFinite(bytes))
        throw invalid('maxResidentBytes must be a positive finite number.');
      maxBytes = bytes;
      evictUntil(maxBytes);
    },
    close() {
      closed = true;
      cache.clear();
      residentBytes = 0;
    },
  };
  return store;
}

export function columnStoreSource(store: ColumnStore): RemoteSource<Row> {
  return {
    async fetchWindow({ startIndex, endIndex, signal }) {
      const rows = await store.readRows(startIndex, endIndex - startIndex, {
        signal,
      });
      return { rows, totalCount: store.getRowCount(), countKind: 'exact' };
    },
  };
}
