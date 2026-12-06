import {
  clearPersistedState,
  createGridPersistence,
  gridMemoryStorage,
  type GridPersistenceStorageChoice,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `const persistence = createGridPersistence({
  namespace: 'clinic',
  enabled: true,
  storage: 'local',
  include: { columns: true, sort: true, filterStructure: true },
  ttlMs: 60_000,
});
persistence.save(grid.exportState());
clearPersistedState('clinic', 'local');`;

const NAMESPACE = 'warui-demo-f16';

const includeControls = [
  ['columns', 'Include columns', true],
  ['sort', 'Include sort', true],
  ['filterStructure', 'Include filter structure', true],
  ['filterValues', 'Include filter values', false],
  ['selection', 'Include selection', false],
] as const;

export default {
  featureId: 'GRID-A29-F16',
  title: 'Privacy-aware state persistence',
  description:
    'Saved grid state is opt-in, drops filter values and selection by default, expires, and can be purged in one call.',
  expectedBehavior:
    'The inspector lists exactly what is stored. Filter text is absent unless explicitly included. Purge removes everything and announces it.',
  controls: [
    {
      name: 'enabled',
      label: 'Enable persistence',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'storage',
      label: 'Storage',
      type: 'select',
      default: 'memory',
      options: [
        { label: 'Memory', value: 'memory' },
        { label: 'Session storage', value: 'session' },
        { label: 'Local storage', value: 'local' },
      ],
    },
    ...includeControls.map(
      ([name, label, def]) =>
        ({ name, label, type: 'checkbox', default: def }) as const,
    ),
    {
      name: 'ttl',
      label: 'Time to live',
      type: 'select',
      default: '0',
      options: [
        { label: 'No expiry', value: '0' },
        { label: '1 minute', value: '60000' },
        { label: '1 hour', value: '3600000' },
      ],
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'createGridPersistence',
      description: 'Creates a save/load/clear handle for one grid.',
    },
    {
      kind: 'Method',
      name: 'clearPersistedState',
      description: 'Removes every key under a namespace.',
    },
    {
      kind: 'Property',
      name: 'persistence.enabled',
      description: 'Off by default.',
    },
    {
      kind: 'Property',
      name: 'persistence.storage',
      description: "'memory', 'session', 'local' or a custom adapter.",
    },
    {
      kind: 'Property',
      name: 'persistence.include',
      description: 'Slices to store.',
    },
    {
      kind: 'Property',
      name: 'persistence.excludeFilterValues',
      description: 'Never write filter values when true.',
    },
    {
      kind: 'Property',
      name: 'persistence.ttlMs',
      description: 'Expiry in milliseconds.',
    },
    {
      kind: 'Property',
      name: 'persistence.serialize',
      description: 'Encryption or encoding hook.',
    },
    {
      kind: 'Property',
      name: 'persistence.deserialize',
      description: 'Inverse of serialize.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(host, values) {
    const doc = host.ownerDocument;
    const storage = String(values.storage) as GridPersistenceStorageChoice;
    const ttl = Number(values.ttl);
    const inc = (name: string) => values[name] === true;
    const persistence = createGridPersistence({
      namespace: NAMESPACE,
      gridId: 'patients',
      enabled: values.enabled === true,
      storage,
      include: {
        columns: inc('columns'),
        sort: inc('sort'),
        filterStructure: inc('filterStructure'),
        filterValues: inc('filterValues'),
        selection: inc('selection'),
      },
      ...(ttl > 0 && { ttlMs: ttl }),
    });

    const label = doc.createElement('label');
    label.textContent = 'Patient name filter ';
    const filter = doc.createElement('input');
    filter.type = 'text';
    filter.value = 'Jane Patient';
    label.append(filter);
    const selLabel = doc.createElement('label');
    selLabel.textContent = ' Select row p-1042 ';
    const select = doc.createElement('input');
    select.type = 'checkbox';
    select.checked = true;
    selLabel.append(select);
    const purge = doc.createElement('button');
    purge.type = 'button';
    purge.textContent = 'Purge saved state';
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    const inspector = doc.createElement('pre');
    inspector.setAttribute('aria-label', 'Storage inspector');
    inspector.tabIndex = 0;

    const inspect = () => {
      const lines: string[] = [];
      try {
        const store =
          storage === 'session'
            ? sessionStorage
            : storage === 'local'
              ? localStorage
              : null;
        if (store) {
          for (let i = 0; i < store.length; i++) {
            const k = store.key(i);
            if (k?.startsWith(`${NAMESPACE}:`))
              lines.push(`${k} = ${store.getItem(k) ?? ''}`);
          }
        } else {
          for (const k of gridMemoryStorage.keys?.() ?? []) {
            if (k.startsWith(`${NAMESPACE}:`))
              lines.push(`${k} = ${gridMemoryStorage.getItem(k) ?? ''}`);
          }
        }
      } catch {
        lines.push('Storage is not available.');
      }
      inspector.textContent = lines.length
        ? lines.join('\n')
        : 'Storage is empty.';
    };

    const save = () => {
      const result = persistence.save({
        columns: [{ id: 'name', width: 160 }, { id: 'age' }],
        query: {
          sort: [{ columnId: 'name', direction: 'asc' }],
          filter: { name: { operator: 'contains', value: filter.value } },
        },
        selection: select.checked
          ? { inclusive: true, ids: ['p-1042'] }
          : { inclusive: true, ids: [] },
      });
      status.textContent = result.ok
        ? 'State saved.'
        : result.reason === 'disabled'
          ? 'Persistence is disabled: nothing is stored.'
          : result.message;
      inspect();
    };
    filter.addEventListener('input', save);
    select.addEventListener('change', save);
    purge.addEventListener('click', () => {
      const result = clearPersistedState(NAMESPACE, storage);
      status.textContent = result.message;
      inspect();
    });
    host.append(label, selLabel, purge, status, inspector);
    inspect();
    if (values.enabled === true) save();
  },
} satisfies Example;
