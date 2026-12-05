import {
  ColumnStoreError,
  memoryBackend,
  openColumnStore,
  opfsBackend,
  type ColumnStore,
  type ColumnStoreBackend,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const source = `const store = await openColumnStore({
  name: 'transactions',
  backend: 'auto',              // OPFS when available, memory otherwise
  columns: [{ id: 'id', type: 'i32' }, { id: 'amount', type: 'f64' }, { id: 'category', type: 'text' }],
  pageRows: 500,
  maxResidentBytes: 12 * 1024,  // resident page cache budget
  onStorageError: (error) => console.warn(error.code, error.message),
});
store.append(rows);
await store.commit();                     // pages first, then the manifest
const page = await store.readRows(19_500, 10);
console.log(store.getStorageStats());     // loads, evictions, resident bytes
const api = createGrid({ rows: [], columns, rowModel: 'remote', remoteSource: columnStoreSource(store) });`;

const PAGE_ROWS = 500;
const TOTAL = 20_000;
const VISIBLE = 10;
const COLUMNS = ['id', 'amount', 'category'] as const;
const CATEGORIES = ['rent', 'food', 'travel', 'tools'];

/** Deterministic transaction fixture: no randomness, so values can be compared after reloads. */
const transaction = (i: number) => ({
  id: i + 1,
  amount:
    i % 97 === 0
      ? null
      : Math.round(((i * 7919) % 100_000) + 0.25 * (i % 4)) / 100,
  category: CATEGORIES[i % CATEGORIES.length] ?? null,
});

export default {
  featureId: 'GRID-A01-F29',
  title: 'Disk-paged column storage',
  description:
    'A column store spills cold pages to the origin private file system (or an injected native file-store bridge) and keeps a bounded page cache in memory. Versioned manifests mark committed data.',
  expectedBehavior:
    'Jumping back to an evicted page restores the same record values. Resident page bytes stay within the budget. A failed write leaves the previous committed manifest readable after reopening.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'openColumnStore',
      type: '(options: ColumnStoreOptions) => Promise<ColumnStore>',
      description:
        'Opens the newest valid committed manifest, or creates an empty store from columns.',
    },
    {
      kind: 'Option',
      name: 'maxResidentBytes',
      type: 'number',
      description:
        'Budget for decoded pages kept in memory; least-recently-used pages are evicted.',
    },
    {
      kind: 'Method',
      name: 'getStorageStats()',
      type: '() => StorageStats',
      description:
        'Backend, committed version, resident bytes and pages, loads, evictions and failed writes.',
    },
    {
      kind: 'Option',
      name: 'onStorageError',
      type: '(error: ColumnStoreError) => void',
      description:
        'Receives quota, write, read, corrupt-page, corrupt-manifest and persistence-unavailable errors.',
    },
    {
      kind: 'Function',
      name: 'columnStoreSource',
      type: '(store: ColumnStore) => RemoteSource',
      description: 'Serves store windows to createGrid with rowModel remote.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  async render(target) {
    const doc = target.ownerDocument;
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    const info = doc.createElement('p');
    const statsLine = doc.createElement('p');
    const current = doc.createElement('p');
    const grid = doc.createElement('div');
    grid.setAttribute('role', 'grid');
    grid.setAttribute('aria-label', 'Transactions');
    grid.setAttribute('aria-rowcount', String(TOTAL + 1));
    grid.setAttribute('aria-colcount', String(COLUMNS.length));
    grid.style.cssText =
      'display:block;max-width:32rem;font-variant-numeric:tabular-nums';

    let failWrites = false;
    let inner: ColumnStoreBackend = memoryBackend();
    let backendNote = 'memory (persistence unavailable)';
    try {
      const root = await navigator.storage.getDirectory();
      await root
        .removeEntry('warui-demo-f29', { recursive: true })
        .catch(() => undefined);
      inner = await opfsBackend({
        getRoot: () => Promise.resolve(root),
        directory: 'warui-demo-f29',
      });
      backendNote = 'origin private file system';
    } catch {
      // Private windows and old browsers have no OPFS: the store keeps working in memory.
    }
    const backend: ColumnStoreBackend = {
      get kind() {
        return inner.kind;
      },
      get persistent() {
        return inner.persistent;
      },
      read: (path) => inner.read(path),
      remove: (path) => inner.remove(path),
      list: (prefix) => inner.list(prefix),
      write: (path, bytes) =>
        failWrites
          ? Promise.reject(
              new DOMException('Simulated full disk', 'QuotaExceededError'),
            )
          : inner.write(path, bytes),
    };
    let budget = 12 * 1024;
    let lastError = '';
    const open = (columns?: boolean) =>
      openColumnStore({
        name: 'transactions',
        backend,
        pageRows: PAGE_ROWS,
        maxResidentBytes: budget,
        ...(columns && {
          columns: [
            { id: 'id', type: 'i32' },
            { id: 'amount', type: 'f64' },
            { id: 'category', type: 'text' },
          ] as const,
        }),
        onStorageError: (error) => (lastError = error.code),
      });

    status.textContent = `Writing ${TOTAL.toLocaleString('en')} rows…`;
    target.append(status);
    let store: ColumnStore = await open(true);
    store.append(Array.from({ length: TOTAL }, (_, i) => transaction(i)));
    try {
      await store.commit();
    } catch {
      // OPFS without createWritable (older WebKit): keep the demo usable in memory.
      inner = memoryBackend();
      backendNote = 'memory (file writes unavailable)';
      store = await open(true);
      store.append(Array.from({ length: TOTAL }, (_, i) => transaction(i)));
      await store.commit();
    }
    info.textContent = `Backend: ${backendNote}.`;

    let page = 0;
    let cell = { row: 0, column: 0 };
    let generation = 0;
    const paintStats = () => {
      const s = store.getStorageStats();
      statsLine.textContent = `Version ${s.committedVersion}; rows ${s.rowCount}; resident ${s.residentBytes} / ${s.maxResidentBytes} bytes in ${s.residentPages} pages; loads: ${s.loads}; evictions: ${s.evictions}.`;
    };
    const cellId = () =>
      `Current cell: row ${page * PAGE_ROWS + cell.row + 1}, ${COLUMNS[cell.column]}`;
    const show = async (next: number) => {
      const pages = Math.ceil(store.getRowCount() / PAGE_ROWS);
      page = Math.max(0, Math.min(pages - 1, next));
      const mine = ++generation;
      const fromCache = store.isResident(page * PAGE_ROWS);
      status.textContent = `Loading page ${page + 1}…`;
      grid.setAttribute('aria-busy', 'true');
      const rows = await store.readRows(page * PAGE_ROWS, VISIBLE);
      if (mine !== generation) return;
      const hadFocus = grid.contains(doc.activeElement);
      const header = COLUMNS.map((name) => {
        const th = doc.createElement('div');
        th.setAttribute('role', 'columnheader');
        th.textContent = name;
        th.style.flex = '1';
        return th;
      });
      const headRow = doc.createElement('div');
      headRow.setAttribute('role', 'row');
      headRow.setAttribute('aria-rowindex', '1');
      headRow.style.cssText = 'display:flex;font-weight:600';
      headRow.append(...header);
      const body = rows.map((record, r) => {
        const line = doc.createElement('div');
        line.setAttribute('role', 'row');
        line.setAttribute('aria-rowindex', String(page * PAGE_ROWS + r + 2));
        line.style.display = 'flex';
        COLUMNS.forEach((name, c) => {
          const td = doc.createElement('div');
          td.setAttribute('role', 'gridcell');
          td.tabIndex = r === cell.row && c === cell.column ? 0 : -1;
          td.dataset.cell = `${r}:${c}`;
          td.style.flex = '1';
          const value = record[name];
          td.textContent =
            value === null || value === undefined ? '—' : String(value);
          line.append(td);
        });
        return line;
      });
      grid.replaceChildren(headRow, ...body);
      grid.removeAttribute('aria-busy');
      // Keep the same current cell after the page reloads; move DOM focus only if it was in the grid.
      if (hadFocus) grid.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
      current.textContent = cellId();
      status.textContent = `Page ${page + 1} loaded (${fromCache ? 'from cache' : 'from disk'}). Resident: ${store.getStorageStats().residentBytes} / ${budget} bytes.`;
      paintStats();
    };
    grid.addEventListener('click', (event) => {
      const td = (event.target as Element).closest<HTMLElement>('[data-cell]');
      const [row, column] = (td?.dataset.cell ?? '').split(':').map(Number);
      if (!td || row === undefined || column === undefined) return;
      cell = { row, column };
      for (const other of grid.querySelectorAll<HTMLElement>('[data-cell]'))
        other.tabIndex = other === td ? 0 : -1;
      current.textContent = cellId();
    });
    grid.addEventListener('keydown', (event) => {
      const move: Record<string, [number, number]> = {
        ArrowUp: [-1, 0],
        ArrowDown: [1, 0],
        ArrowLeft: [0, -1],
        ArrowRight: [0, 1],
      };
      const delta = move[event.key];
      if (!delta) return;
      event.preventDefault();
      cell = {
        row: Math.max(0, Math.min(VISIBLE - 1, cell.row + delta[0])),
        column: Math.max(
          0,
          Math.min(COLUMNS.length - 1, cell.column + delta[1]),
        ),
      };
      for (const td of grid.querySelectorAll<HTMLElement>('[data-cell]'))
        td.tabIndex = td.dataset.cell === `${cell.row}:${cell.column}` ? 0 : -1;
      grid.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
      current.textContent = cellId();
    });

    const label = doc.createElement('label');
    label.textContent = 'Cache budget ';
    const select = doc.createElement('select');
    for (const [value, text] of [
      [12 * 1024, '12 KB (one page set)'],
      [48 * 1024, '48 KB'],
      [256 * 1024, '256 KB'],
    ] as const)
      select.add(
        new Option(text, String(value), value === budget, value === budget),
      );
    select.addEventListener('change', () => {
      budget = Number(select.value);
      store.setMaxResidentBytes(budget);
      paintStats();
      status.textContent = `Budget set to ${budget} bytes. Resident: ${store.getStorageStats().residentBytes} bytes.`;
    });
    label.append(select);
    const failLabel = doc.createElement('label');
    const fail = doc.createElement('input');
    fail.type = 'checkbox';
    fail.addEventListener('change', () => (failWrites = fail.checked));
    failLabel.append(fail, ' Simulate storage failure');

    const nav = doc.createElement('div');
    nav.setAttribute('role', 'group');
    nav.setAttribute('aria-label', 'Page jumps');
    const last = () => Math.ceil(store.getRowCount() / PAGE_ROWS) - 1;
    nav.append(
      action(doc, 'First page', () => void show(0)),
      action(doc, 'Previous page', () => void show(page - 1)),
      action(doc, 'Next page', () => void show(page + 1)),
      action(doc, 'Page 20', () => void show(19)),
      action(doc, 'Last page', () => void show(last())),
    );
    const write = doc.createElement('div');
    write.append(
      action(doc, 'Append 500 rows and commit', () => {
        const start = store.getRowCount() + store.getStorageStats().pendingRows;
        store.append(
          Array.from({ length: PAGE_ROWS }, (_, i) => transaction(start + i)),
        );
        store.commit().then(
          (version) => {
            status.textContent = `Committed version ${version} with ${store.getRowCount()} rows.`;
            paintStats();
          },
          (error: unknown) => {
            const code =
              error instanceof ColumnStoreError ? error.code : 'unknown';
            status.textContent = `Commit failed: ${code === 'quota' ? 'quota exceeded' : code}. Version ${store.getStorageStats().committedVersion} is still committed.`;
            paintStats();
          },
        );
      }),
      action(doc, 'Reopen store', () => {
        store.close();
        void open().then((next) => {
          store = next;
          status.textContent = `Reopened version ${store.getStorageStats().committedVersion} with ${store.getRowCount()} rows${lastError ? ` (last error: ${lastError})` : ''}.`;
          paintStats();
          void show(page).then(
            () =>
              (status.textContent = `Reopened version ${store.getStorageStats().committedVersion} with ${store.getRowCount()} rows.`),
          );
        });
      }),
    );
    const controls = doc.createElement('div');
    controls.append(label, ' ', failLabel);
    target.append(info, controls, nav, grid, current, write, statsLine);
    await show(0);
  },
} satisfies Example;
