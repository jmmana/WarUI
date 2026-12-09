import {
  ColumnStoreError,
  createGrid,
  type ColumnDef,
  memoryBackend,
  openColumnStore,
  opfsBackend,
  type ColumnStore,
  type ColumnStoreBackend,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  ColumnStoreError,
  createGrid,
  defineWarGrid,
  memoryBackend,
  openColumnStore,
  opfsBackend,
  type ColumnDef,
  type ColumnStore,
  type ColumnStoreBackend,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const panel = target.appendChild(document.createElement('div'));
const addOutput = (label: string, initial = '', _title?: string) => {
  const result = panel.appendChild(document.createElement('output'));
  result.setAttribute('aria-label', label);
  result.value = initial;
  return result;
};
const toolbar = target.appendChild(document.createElement('div'));
const addField = (label: string, control: HTMLElement) => {
  const wrapper = toolbar.appendChild(document.createElement('label'));
  wrapper.append(label + ' ', control);
  return control;
};
const addSelect = (
  label: string,
  choices: readonly (readonly [string, string])[],
  onChange: (value: string) => void,
  initial?: string,
) => {
  const list = document.createElement('select');
  for (const [value, text] of choices)
    list.appendChild(
      Object.assign(document.createElement('option'), {
        value,
        textContent: text,
      }),
    );
  if (initial !== undefined) list.value = initial;
  list.addEventListener('change', () => onChange(list.value));
  addField(label, list);
  return list;
};
const addToggle = (
  label: string,
  checked: boolean,
  onChange: (checked: boolean) => void,
) => {
  const box = document.createElement('input');
  box.type = 'checkbox';
  box.checked = checked;
  box.addEventListener('input', () => onChange(box.checked));
  addField(label, box);
  return box;
};
const addButton = (
  label: string,
  run: () => void,
  _options?: { primary?: boolean; pressed?: boolean },
) => {
  const element = toolbar.appendChild(document.createElement('button'));
  element.type = 'button';
  element.textContent = label;
  element.addEventListener('click', run);
  return element;
};
const PAGE_ROWS = 500;
const TOTAL = 20_000;
type Transaction = {
  id: number;
  amount: number | null;
  category: string | null;
};
const gridColumns: ColumnDef<Transaction>[] = [
  { id: 'id', field: 'id', header: 'Id', width: 90, sortable: true },
  {
    id: 'amount',
    field: 'amount',
    header: 'Amount',
    width: 130,
    sortable: true,
    valueFormatter: (value) =>
      typeof value === 'number' ? String(value) : '—',
  },
  {
    id: 'category',
    field: 'category',
    header: 'Category',
    width: 150,
    sortable: true,
  },
];
const CATEGORIES = ['rent', 'food', 'travel', 'tools'];
const transaction = (i: number) => ({
  id: i + 1,
  amount:
    i % 97 === 0
      ? null
      : Math.round(((i * 7919) % 100_000) + 0.25 * (i % 4)) / 100,
  category: CATEGORIES[i % CATEGORIES.length] ?? null,
});
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.rowData = [];
warGrid.columns = gridColumns;
warGrid.gridOptions = { getRowId: (row) => String(row.id) };
warGrid.label = 'Transactions';
warGrid.selectionMode = 'single';
warGrid.height = 320;
warGrid.viewOptions = {
  editable: [],
};
target.append(warGrid, panel);
const status = addOutput('Page status', '', 'Column store');
const info = addOutput('Backend', '', 'Storage backend');
const statsLine = addOutput('Storage stats', '', 'Cache and versions');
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

status.value = \`Writing \${TOTAL.toLocaleString('en')} rows…\`;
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
info.value = \`Backend: \${backendNote}.\`;

let page = 0;
let generation = 0;
const paintStats = () => {
  const s = store.getStorageStats();
  statsLine.value = \`Version \${s.committedVersion}; rows \${s.rowCount}; resident \${s.residentBytes} / \${s.maxResidentBytes} bytes in \${s.residentPages} pages; loads: \${s.loads}; evictions: \${s.evictions}.\`;
};
const show = async (next: number) => {
  const pages = Math.ceil(store.getRowCount() / PAGE_ROWS);
  page = Math.max(0, Math.min(pages - 1, next));
  const mine = ++generation;
  const fromCache = store.isResident(page * PAGE_ROWS);
  status.value = \`Loading page \${page + 1}…\`;
  const rows = (await store.readRows(
    page * PAGE_ROWS,
    PAGE_ROWS,
  )) as unknown as Transaction[];
  if (mine !== generation) return;
  const previous = warGrid.api!;
  warGrid.grid = createGrid<Transaction>({
    batching: 'sync',
    rows,
    columns: gridColumns,
    getRowId: (row) => String(row.id),
  });
  previous.dispose();
  status.value = \`Page \${page + 1} loaded (\${fromCache ? 'from cache' : 'from disk'}). Resident: \${store.getStorageStats().residentBytes} / \${budget} bytes.\`;
  paintStats();
};

addSelect(
  'Cache budget',
  [
    ['12288', '12 KB (one page set)'],
    ['49152', '48 KB'],
    ['262144', '256 KB'],
  ],
  (value) => {
    budget = Number(value);
    store.setMaxResidentBytes(budget);
    paintStats();
    status.value = \`Budget set to \${budget} bytes. Resident: \${store.getStorageStats().residentBytes} bytes.\`;
  },
  String(budget),
);
addToggle('Simulate storage failure', false, (on) => (failWrites = on));
const last = () => Math.ceil(store.getRowCount() / PAGE_ROWS) - 1;
addButton('First page', () => void show(0));
addButton('Previous page', () => void show(page - 1));
addButton('Next page', () => void show(page + 1));
addButton('Page 20', () => void show(19));
addButton('Last page', () => void show(last()));
addButton('Append 500 rows and commit', () => {
  const start = store.getRowCount() + store.getStorageStats().pendingRows;
  store.append(
    Array.from({ length: PAGE_ROWS }, (_, i) => transaction(start + i)),
  );
  store.commit().then(
    (version) => {
      status.value = \`Committed version \${version} with \${store.getRowCount()} rows.\`;
      paintStats();
    },
    (error: unknown) => {
      const code = error instanceof ColumnStoreError ? error.code : 'unknown';
      status.value = \`Commit failed: \${code === 'quota' ? 'quota exceeded' : code}. Version \${store.getStorageStats().committedVersion} is still committed.\`;
      paintStats();
    },
  );
});
addButton('Reopen store', () => {
  store.close();
  void open().then((next) => {
    store = next;
    status.value = \`Reopened version \${store.getStorageStats().committedVersion} with \${store.getRowCount()} rows\${lastError ? \` (last error: \${lastError})\` : ''}.\`;
    paintStats();
    void show(page).then(
      () =>
        (status.value = \`Reopened version \${store.getStorageStats().committedVersion} with \${store.getRowCount()} rows.\`),
    );
  });
});
await show(0);
`;

const PAGE_ROWS = 500;
const TOTAL = 20_000;
type Transaction = {
  id: number;
  amount: number | null;
  category: string | null;
};
const gridColumns: ColumnDef<Transaction>[] = [
  { id: 'id', field: 'id', header: 'Id', width: 90, sortable: true },
  {
    id: 'amount',
    field: 'amount',
    header: 'Amount',
    width: 130,
    sortable: true,
    valueFormatter: (value) =>
      typeof value === 'number' ? String(value) : '—',
  },
  {
    id: 'category',
    field: 'category',
    header: 'Category',
    width: 150,
    sortable: true,
  },
];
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
      type: '(options) => Promise',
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
      name: 'getStorageStats',
      type: '() => stats',
      description:
        'Backend, committed version, resident bytes and pages, loads, evictions and failed writes.',
    },
    {
      kind: 'Option',
      name: 'onStorageError',
      type: '(error) => void',
      description:
        'Receives quota, write, read, corrupt-page, corrupt-manifest and persistence-unavailable errors.',
    },
    {
      kind: 'Function',
      name: 'columnStoreSource',
      type: '(store) => source',
      description: 'Serves store windows to createGrid with rowModel remote.',
    },
  ],
  sources: gridSources(snippet),
  async render(target) {
    const demo = mountGridDemo<Transaction>(target, {
      data: [],
      columns: gridColumns,
      gridOptions: { getRowId: (row) => String(row.id) },
      label: 'Transactions',
      selection: 'single',
      editable: [],
      height: 320,
    });
    const status = demo.output('Page status', '', 'Column store');
    const info = demo.output('Backend', '', 'Storage backend');
    const statsLine = demo.output('Storage stats', '', 'Cache and versions');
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

    status.value = `Writing ${TOTAL.toLocaleString('en')} rows…`;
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
    info.value = `Backend: ${backendNote}.`;

    let page = 0;
    let generation = 0;
    const paintStats = () => {
      const s = store.getStorageStats();
      statsLine.value = `Version ${s.committedVersion}; rows ${s.rowCount}; resident ${s.residentBytes} / ${s.maxResidentBytes} bytes in ${s.residentPages} pages; loads: ${s.loads}; evictions: ${s.evictions}.`;
    };
    const show = async (next: number) => {
      const pages = Math.ceil(store.getRowCount() / PAGE_ROWS);
      page = Math.max(0, Math.min(pages - 1, next));
      const mine = ++generation;
      const fromCache = store.isResident(page * PAGE_ROWS);
      status.value = `Loading page ${page + 1}…`;
      const rows = (await store.readRows(
        page * PAGE_ROWS,
        PAGE_ROWS,
      )) as unknown as Transaction[];
      if (mine !== generation) return;
      const previous = demo.grid;
      demo.setGrid(
        createGrid<Transaction>({
          batching: 'sync',
          rows,
          columns: gridColumns,
          getRowId: (row) => String(row.id),
        }),
      );
      previous.dispose();
      status.value = `Page ${page + 1} loaded (${fromCache ? 'from cache' : 'from disk'}). Resident: ${store.getStorageStats().residentBytes} / ${budget} bytes.`;
      paintStats();
    };

    demo.select(
      'Cache budget',
      [
        ['12288', '12 KB (one page set)'],
        ['49152', '48 KB'],
        ['262144', '256 KB'],
      ],
      (value) => {
        budget = Number(value);
        store.setMaxResidentBytes(budget);
        paintStats();
        status.value = `Budget set to ${budget} bytes. Resident: ${store.getStorageStats().residentBytes} bytes.`;
      },
      String(budget),
    );
    demo.toggle('Simulate storage failure', false, (on) => (failWrites = on));
    const last = () => Math.ceil(store.getRowCount() / PAGE_ROWS) - 1;
    demo.button('First page', () => void show(0));
    demo.button('Previous page', () => void show(page - 1));
    demo.button('Next page', () => void show(page + 1));
    demo.button('Page 20', () => void show(19));
    demo.button('Last page', () => void show(last()));
    demo.button('Append 500 rows and commit', () => {
      const start = store.getRowCount() + store.getStorageStats().pendingRows;
      store.append(
        Array.from({ length: PAGE_ROWS }, (_, i) => transaction(start + i)),
      );
      store.commit().then(
        (version) => {
          status.value = `Committed version ${version} with ${store.getRowCount()} rows.`;
          paintStats();
        },
        (error: unknown) => {
          const code =
            error instanceof ColumnStoreError ? error.code : 'unknown';
          status.value = `Commit failed: ${code === 'quota' ? 'quota exceeded' : code}. Version ${store.getStorageStats().committedVersion} is still committed.`;
          paintStats();
        },
      );
    });
    demo.button('Reopen store', () => {
      store.close();
      void open().then((next) => {
        store = next;
        status.value = `Reopened version ${store.getStorageStats().committedVersion} with ${store.getRowCount()} rows${lastError ? ` (last error: ${lastError})` : ''}.`;
        paintStats();
        void show(page).then(
          () =>
            (status.value = `Reopened version ${store.getStorageStats().committedVersion} with ${store.getRowCount()} rows.`),
        );
      });
    });
    await show(0);
  },
} satisfies Example;
