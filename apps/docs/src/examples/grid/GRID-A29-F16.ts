import {
  clearPersistedState,
  createGrid,
  createGridPersistence,
  gridMemoryStorage,
  type GridPersistenceStorageChoice,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Patient {
  id: string;
  name: string;
  age: number;
}
const firstNames = ['Alex', 'Blair', 'Casey', 'Drew', 'Eden', 'Frankie'];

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
  controls: [],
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
  render(target) {
    const patients: Patient[] = Array.from({ length: 60 }, (_, index) => ({
      id: `p-${1000 + index}`,
      name:
        index === 42
          ? 'Jane Patient'
          : `${firstNames[index % firstNames.length]} ${index}`,
      age: 20 + ((index * 7) % 60),
    }));
    const settings = {
      enabled: false,
      storage: 'memory' as GridPersistenceStorageChoice,
      ttl: 0,
      include: {
        columns: true,
        sort: true,
        filterStructure: true,
        filterValues: false,
        selection: false,
      },
    };
    let filterText = 'Jane Patient';
    let selected = true;

    const grid = createGrid<Patient>({
      batching: 'sync',
      getRowId: (row) => row.id,
      defaultColDef: { sortable: true },
      rows: patients,
      columns: [
        { id: 'id', field: 'id', header: 'Id', width: 120 },
        { id: 'name', field: 'name', header: 'Name', width: 200 },
        { id: 'age', field: 'age', header: 'Age', width: 100 },
      ],
    });
    const demo = mountGridDemo<Patient>(target, {
      grid,
      label: 'Patients',
      height: 280,
      selection: 'multiple',
      editable: [],
      hideStatus: true,
    });
    const status = demo.output('Save result', '', 'Save result');
    const inspector = demo.code('Stored state');
    inspector.setAttribute('aria-label', 'Storage inspector');

    const makePersistence = () => {
      const ttl = settings.ttl;
      return createGridPersistence({
        namespace: NAMESPACE,
        gridId: 'patients',
        enabled: settings.enabled,
        storage: settings.storage,
        include: { ...settings.include },
        ...(ttl > 0 && { ttlMs: ttl }),
      });
    };
    let persistence = makePersistence();

    const inspect = () => {
      const lines: string[] = [];
      try {
        const store =
          settings.storage === 'session'
            ? sessionStorage
            : settings.storage === 'local'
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
          filter: { name: { operator: 'contains', value: filterText } },
        },
        selection: selected
          ? { inclusive: true, ids: ['p-1042'] }
          : { inclusive: true, ids: [] },
      });
      status.value = result.ok
        ? 'State saved.'
        : result.reason === 'disabled'
          ? 'Persistence is disabled: nothing is stored.'
          : result.message;
      inspect();
    };
    const reconfigure = () => {
      persistence = makePersistence();
      inspect();
      if (settings.enabled) save();
    };

    demo.toggle('Enable persistence', false, (on) => {
      settings.enabled = on;
      reconfigure();
    });
    demo.select(
      'Storage',
      [
        ['memory', 'Memory'],
        ['session', 'Session storage'],
        ['local', 'Local storage'],
      ],
      (value) => {
        settings.storage = value as GridPersistenceStorageChoice;
        reconfigure();
      },
      settings.storage,
    );
    for (const [name, label, def] of includeControls) {
      demo.toggle(label, def, (on) => {
        settings.include[name] = on;
        reconfigure();
      });
    }
    demo.select(
      'Time to live',
      [
        ['0', 'No expiry'],
        ['60000', '1 minute'],
        ['3600000', '1 hour'],
      ],
      (value) => {
        settings.ttl = Number(value);
        reconfigure();
      },
      '0',
    );
    const filter = demo.input('Patient name filter', {}, (value) => {
      filterText = value;
      showRows();
      save();
    });
    filter.value = filterText;
    demo.toggle('Select row p-1042', true, (on) => {
      selected = on;
      grid.setSelection(on ? ['p-1042'] : []);
      save();
    });
    demo.button('Purge saved state', () => {
      const result = clearPersistedState(NAMESPACE, settings.storage);
      status.value = result.message;
      inspect();
    });

    function showRows() {
      const needle = filterText.toLowerCase();
      grid.setRows(
        patients.filter((patient) =>
          patient.name.toLowerCase().includes(needle),
        ),
      );
      demo.refresh();
    }
    showRows();
    grid.setSelection(['p-1042']);
    inspect();
  },
} satisfies Example;
