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
};
