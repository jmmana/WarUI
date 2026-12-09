import type { Example } from '../../lib/examples.js';
import { createTree, mountTreeDemo } from './_demo/tree-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  defineWarGrid,
  type WarGridColumn,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const createTree = () =>
  ['Engineering', 'Sales', 'Support'].flatMap((department, d) => [
    {
      id: \`d\${d}\`,
      parentId: undefined as string | undefined,
      name: department,
      owner: 'Ada',
      size: 0,
    },
    ...[0, 1, 2].flatMap((t) => [
      {
        id: \`d\${d}t\${t}\`,
        parentId: \`d\${d}\`,
        name: \`\${department} team \${t + 1}\`,
        owner: 'Bruno',
        size: 0,
      },
      ...[0, 1, 2, 3].map((p) => ({
        id: \`d\${d}t\${t}p\${p}\`,
        parentId: \`d\${d}t\${t}\`,
        name: \`Person \${d + 1}.\${t + 1}.\${p + 1}\`,
        owner: ['Ada', 'Bruno', 'Celia', 'Diego'][p]!,
        size: 1 + ((d * 7 + t * 5 + p * 3) % 17),
      })),
    ]),
  ]);
const treeColumns: WarGridColumn<any>[] = [
  { id: 'name', header: 'Name', width: 320 },
  { id: 'owner', header: 'Owner', width: 160 },
  { id: 'size', header: 'Size', width: 120, aggregate: 'sum' },
];
const toolbar = target.appendChild(document.createElement('div'));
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
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Organization';
warGrid.rowData = createTree();
warGrid.columns = treeColumns;
warGrid.treeData = {
  getParentId: (row: any) => row.parentId,
  defaultExpandedLevel: 2,
  checkboxes: true,
};
target.append(warGrid);
let round = 0;
addButton('Refresh all data', () => {
  round++;
  warGrid.treeApi!.setRows(
    createTree().map((row) => ({ ...row, name: \`\${row.name} v\${round}\` })),
  );
});
addButton('Remove first team', () =>
  warGrid.treeApi!.applyTransaction({ remove: ['d0t0'] }),
);
`;

export default {
  featureId: 'GRID-A17-F16',
  title: 'Preserve expansion across data updates',
  description:
    'When rowData is replaced or updated through transactions, expansion and open details are kept for rows whose ids still exist. This prevents the tree from collapsing on every live refresh. Optional animation highlights changed rows.',
  expectedBehavior:
    'Replace the data or apply a change: open nodes and selection of rows that still exist are kept.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'getRowId',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'applyTransaction',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'preserveExpansionOnUpdate',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'flashChangedRows',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { kit, demo } = mountTreeDemo(target, { checkboxes: true });
    let round = 0;
    demo.button('Refresh all data', () => {
      round++;
      kit.setRows(
        createTree().map((row) => ({ ...row, name: `${row.name} v${round}` })),
      );
    });
    demo.button('Remove first team', () =>
      kit.applyTransaction({ remove: ['d0t0'] }),
    );
  },
} satisfies Example;
