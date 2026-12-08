import type { Example } from '../../lib/examples.js';
import { mountTreeDemo } from './_demo/tree-demo.js';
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
const panel = target.appendChild(document.createElement('div'));
const addOutput = (label: string, initial = '', _title?: string) => {
  const result = panel.appendChild(document.createElement('output'));
  result.setAttribute('aria-label', label);
  result.value = initial;
  return result;
};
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
  columns: [
    { id: 'name', header: 'Name' },
    {
      id: 'owner',
      header: 'Owner',
      aggFunc: (_values, rows) =>
        \`\${new Set(rows.map((r) => r.owner)).size} owners\`,
    },
    { id: 'size', header: 'Size', aggFunc: 'sum' },
  ],
};
target.append(warGrid, panel);
const total = addOutput(
  'Grand total',
  String(warGrid.treeApi!.getGrandTotal().size),
);
addButton('Add 10 to first person', () => {
  const row = warGrid.treeApi!.getRow('d0t0p0')!;
  warGrid.treeApi!.applyTransaction({
    update: [{ ...row, size: row.size + 10 }],
  });
  total.value = String(warGrid.treeApi!.getGrandTotal().size);
});
`;

export default {
  featureId: 'GRID-A17-F09',
  title: 'Tree aggregation',
  description:
    'Computes aggregate values such as sum, average, min, max, count or a custom function for parent rows from their descendants. Values recompute when data is edited or filtered. Aggregates can be shown in the parent row and in an optional grand-total footer.',
  expectedBehavior:
    "Parents show the sum of their people's sizes and the average from the underlying values. Raise a value and only its ancestors change.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'aggFunc (per column)',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'customAggFuncs',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'aggregateOnlyFiltered',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'aggregateLeavesOnly',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { kit, demo } = mountTreeDemo(target, {
      tree: {
        columns: [
          { id: 'name', header: 'Name' },
          {
            id: 'owner',
            header: 'Owner',
            aggFunc: (_values, rows) =>
              `${new Set(rows.map((r) => r.owner)).size} owners`,
          },
          { id: 'size', header: 'Size', aggFunc: 'sum' },
        ],
      },
    });
    const total = demo.output('Grand total', String(kit.getGrandTotal().size));
    demo.button('Add 10 to first person', () => {
      const row = kit.getRow('d0t0p0')!;
      kit.applyTransaction({ update: [{ ...row, size: row.size + 10 }] });
      total.value = String(kit.getGrandTotal().size);
    });
  },
} satisfies Example;
