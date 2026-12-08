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
  defaultExpandedLevel: 3,
  checkboxes: true,
};
target.append(warGrid, panel);
const out = addOutput('Selected', '0 rows, 0 people');
warGrid.treeApi!.on('selectionChanged', () => {
  out.value = \`\${warGrid.treeApi!.getSelectedRows().length} rows, \${warGrid.treeApi!.getSelectedLeafRows().length} people\`;
});
addButton('Select all', () => warGrid.treeApi!.selectAll());
addButton('Clear selection', () => warGrid.treeApi!.clearSelection());
`;

export default {
  featureId: 'GRID-A17-F10',
  title: 'Cascading selection with indeterminate state',
  description:
    'Checkbox selection in tree mode can cascade from parents to descendants, with parents showing an indeterminate state when only some children are selected. Independent and leaf-only modes are also supported. This matches common hierarchical picker expectations.',
  expectedBehavior:
    'Checking a parent checks everything below it, and parents show a mixed state when only some are checked.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'rowSelection',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: "treeSelectionMode ('cascade' | 'independent' | 'leavesOnly')",
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'getSelectedRows',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'getSelectedLeafRows',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { kit, demo } = mountTreeDemo(target, {
      checkboxes: true,
      tree: { defaultExpandedLevel: 3 },
    });
    const out = demo.output('Selected', '0 rows, 0 people');
    kit.on('selectionChanged', () => {
      out.value = `${kit.getSelectedRows().length} rows, ${kit.getSelectedLeafRows().length} people`;
    });
    demo.button('Select all', () => kit.selectAll());
    demo.button('Clear selection', () => kit.clearSelection());
  },
} satisfies Example;
