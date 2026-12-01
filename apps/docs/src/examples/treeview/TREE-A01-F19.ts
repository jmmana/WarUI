import type { Example } from '../../lib/examples.js';
import {
  TreeData,
  button,
  createDataAdapter,
  createTreeList,
  drawTree,
  loadAll,
} from '../../lib/tree-demo.js';

interface Entry {
  id: string;
  name: string;
  parent: string | null;
}

const seed: readonly Entry[] = [
  { id: 'src', name: 'src', parent: null },
  { id: 'src/index.ts', name: 'index.ts', parent: 'src' },
  { id: 'src/ui', name: 'ui', parent: 'src' },
  { id: 'src/ui/button.ts', name: 'button.ts', parent: 'src/ui' },
  { id: 'docs', name: 'docs', parent: null },
  { id: 'docs/readme.md', name: 'readme.md', parent: 'docs' },
];

const source = `import { TreeData, createDataAdapter } from '@warlockcode/warui-core';

const model = new Map(); // id -> { id, name, parent }
const rows = () => [...model.values()];
const childrenOf = (id) => rows().filter((e) => e.parent === id);

const dataAdapter = createDataAdapter({
  getRoots: () => rows().filter((e) => e.parent === null),
  getChildren: (entry) => childrenOf(entry.id),
  getKey: (entry) => entry.id,
  getLabel: (entry) => entry.name,
  hasChildren: (entry) => childrenOf(entry.id).length > 0,
});

const tree = new TreeData({ dataAdapter });
await tree.load();

model.set('src/new.ts', { id: 'src/new.ts', name: 'new.ts', parent: 'src' });
dataAdapter.notify(['src']); // reconcile only the changed branch`;

export default {
  featureId: 'TREE-A01-F19',
  title: 'Custom data adapter',
  description:
    'Bind any back end or in-memory structure through an adapter object, here a Map-based project model.',
  expectedBehavior:
    'Both adapters render the same tree. After a mutation and adapter.notify(), the tree reconciles.',
  status: 'experimental',
  controls: [
    {
      name: 'adapter',
      label: 'Adapter',
      type: 'select',
      default: 'flat',
      options: [
        { value: 'flat', label: 'Built-in flat adapter' },
        { value: 'map', label: 'Custom Map adapter' },
      ],
    },
  ],
  api: [
    {
      kind: 'Option',
      name: 'dataAdapter',
      type: 'TreeDataAdapter<T>',
      description:
        'Supplies roots, children, keys and labels. Takes precedence over data and dataShape; a warning is raised if both are set.',
    },
    {
      kind: 'Method',
      name: 'dataAdapter.getRoots',
      type: '() => T[] | Promise<T[]>',
      description: 'Returns the root items.',
    },
    {
      kind: 'Method',
      name: 'dataAdapter.getChildren',
      type: '(item: T) => T[] | Promise<T[]>',
      description: 'Returns the children of an item, synchronously or as a promise.',
    },
    {
      kind: 'Method',
      name: 'dataAdapter.getKey',
      type: '(item: T) => string | number | bigint',
      description: 'Returns the stable key of an item.',
    },
    {
      kind: 'Method',
      name: 'dataAdapter.hasChildren',
      type: '(item: T) => boolean',
      description: 'Optional. Without it every node is assumed to have children.',
    },
    {
      kind: 'Method',
      name: 'dataAdapter.notify',
      type: '(keys?: TreeKey[]) => void',
      description:
        'Reconciles the given keys, or everything loaded when no keys are given.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  async render(target, values) {
    const doc = target.ownerDocument;
    const useMap = values.adapter === 'map';
    const model = new Map<string, Entry>(seed.map((e) => [e.id, { ...e }]));
    const rows = (): Entry[] => [...model.values()];
    const childrenOf = (id: string): Entry[] =>
      rows().filter((e) => e.parent === id);
    const mapAdapter = createDataAdapter<Entry>({
      getRoots: () => rows().filter((e) => e.parent === null),
      getChildren: (entry) => childrenOf(entry.id),
      getKey: (entry) => entry.id,
      getLabel: (entry) => entry.name,
      hasChildren: (entry) => childrenOf(entry.id).length > 0,
    });

    const list = createTreeList(doc, 'Project tree');
    const status = doc.createElement('output');
    status.setAttribute('aria-live', 'polite');
    const code = doc.createElement('pre');
    code.hidden = true;
    code.textContent = source;

    let tree: TreeData<Entry> | undefined;
    const redraw = (): void => {
      if (tree) drawTree(doc, tree, list, { all: true });
    };
    const bind = async (): Promise<void> => {
      tree?.dispose();
      const next = useMap
        ? new TreeData<Entry>({ dataAdapter: mapAdapter, onChange: redraw })
        : new TreeData<Entry>({
            dataShape: 'flat',
            data: rows(),
            key: 'id',
            parentKey: 'parent',
            label: 'name',
            onChange: redraw,
          });
      tree = next;
      await next.load();
      await loadAll(next);
      redraw();
      status.value = `${useMap ? 'Map adapter' : 'Flat adapter'}: ${rows().length} entries`;
    };

    let counter = 0;
    target.append(
      button(doc, 'Mutate the Map and notify', async () => {
        counter += 1;
        const entry: Entry = {
          id: `src/added-${counter}.ts`,
          name: `added-${counter}.ts`,
          parent: 'src',
        };
        model.set(entry.id, entry);
        if (useMap) {
          mapAdapter.notify(['src']);
          status.value = 'Map mutated; notify(["src"]) sent';
        } else {
          await bind();
          status.value = 'The flat adapter is a snapshot, so the tree was rebuilt';
        }
      }),
      button(doc, 'Show the adapter source', () => {
        code.hidden = !code.hidden;
      }),
      status,
      list,
      code,
    );
    await bind();
  },
} satisfies Example;