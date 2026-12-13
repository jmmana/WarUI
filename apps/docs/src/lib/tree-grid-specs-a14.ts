import { html } from 'lit';
import {
  treeCatalog,
  treeFlatData,
  treeGenerate,
  treeOrg,
  treeEditColumns,
  treeOrgColumns,
  treePathData,
} from './tree-grid-kit.js';
import { createTreeGrid } from '../../../../packages/components/src/components/tree-grid/tree-core-factory.js';
import { TreeAdapterScope } from '../../../../packages/components/src/components/tree-grid/tree-adapters.js';
import type { TreeSpec } from './tree-grid-specs.js';

void [
  treeCatalog,
  treeFlatData,
  treeGenerate,
  treeOrg,
  treeOrgColumns,
  treePathData,
  treeEditColumns,
  html,
];

export const treeSpecsA14: Record<string, TreeSpec> = {
  'TREE-A14-F01': [
    'Framework-Agnostic Core Instantiation',
    'createTreeGrid(host, options) mounts the grid into a plain div with no framework. Destroy removes every node and listener and the log confirms teardown, Mount creates it again, and changing the columns through setOptions keeps the expanded rows.',
    {
      data: treeOrg,
      props: { columns: treeOrgColumns, defaultExpandDepth: 1 },
      actions: {
        'Mount in a plain div': (el) => {
          const host = document.createElement('div');
          const h = createTreeGrid(host, {
            data: treeOrg,
            columns: treeOrgColumns,
            defaultExpandDepth: 0,
          });
          h.element!.expandRow('r1');
          h.setOptions({ columns: [{ field: 'name' }] });
          el.dataset.out = JSON.stringify({
            mounted: h.mounted,
            expanded: h.element!.getExpansionState().expanded,
          });
          h.destroy();
          h.destroy();
          el.dataset.out2 = String(host.children.length);
        },
      },
      events: ['war-ready', 'war-destroy'],
      state: (el) =>
        JSON.stringify({
          out: el.dataset.out,
          hostEmptyAfterDestroy: el.dataset.out2,
        }),
    },
  ],
  'TREE-A14-F02': [
    'Web Components Adapter (<war-tree-grid>)',
    'The grid is a standards-based custom element configured through attributes, properties, events and shadow parts. Changing the density or selection-mode attribute updates the grid at once and the inspector shows the reflected values. Events bubble and are composed, so a listener on the document receives them, and ::part(row) styling from the page changes the rows.',
    {
      data: treeCatalog,
      attributes: [
        ['density', 'comfortable'],
        ['selection-mode', 'single'],
      ],
      props: {
        columns: [{ field: 'name' }, { field: 'id' }],
        defaultExpandDepth: 1,
      },
      actions: {
        'Call expandAll()': (el) => {
          el.expandAll?.();
        },
        'Toggle part styling': (el) => {
          el.classList.toggle('part-demo');
        },
      },
      events: ['war-ready', 'war-row-expand', 'war-selection-changed'],
      state: (el) =>
        JSON.stringify({
          density: el.getAttribute('density'),
          selectionMode: el.getAttribute('selection-mode'),
          partDemo: el.classList.contains('part-demo'),
        }),
    },
  ],
  'TREE-A14-F03': [
    'React Adapter',
    'The adapter scope creates one core instance per component lifetime. A StrictMode style unmount and immediate remount reuses it, a real unmount destroys it, inline arrow callbacks keep one stable identity so the core is never re-created, and the typed API is null before mount.',
    {
      data: treeCatalog,
      props: {
        columns: [{ field: 'name' }, { field: 'id' }],
        defaultExpandDepth: 1,
      },
      actions: {
        'Simulate StrictMode remount': (el) => {
          const scope = new TreeAdapterScope({ data: treeCatalog });
          const host = document.createElement('div');
          scope.attach(host);
          scope.detach();
          scope.attach(host);
          el.dataset.out = JSON.stringify({ created: scope.created });
          queueMicrotask(() => {
            scope.detach();
          });
        },
        'Expand all via ref': (el) => {
          el.expandAll?.();
        },
      },
      state: (el) => JSON.stringify({ out: el.dataset.out }),
    },
  ],
};
