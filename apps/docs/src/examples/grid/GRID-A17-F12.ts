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
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Organization';
warGrid.rowData = createTree();
warGrid.columns = treeColumns;
warGrid.treeData = {
  getParentId: (row: any) => row.parentId,
  defaultExpandedLevel: 2,
};
warGrid.detail = {
  maxHeight: 180,
  render(container, { rowId, resized }) {
    const list = document.createElement('ul');
    const count = 1 + (rowId.length % 5);
    for (let i = 0; i < count; i++)
      list.append(
        Object.assign(document.createElement('li'), {
          textContent: \`Note \${i + 1} of \${rowId}\`,
        }),
      );
    const add = document.createElement('button');
    add.type = 'button';
    add.textContent = 'Add a note';
    add.addEventListener('click', () => {
      list.append(
        Object.assign(document.createElement('li'), {
          textContent: 'New note',
        }),
      );
      resized();
    });
    container.append(list, add);
  },
};
target.append(warGrid);
`;

export default {
  featureId: 'GRID-A17-F12',
  title: 'Variable detail heights with virtualization',
  description:
    'Detail panels can have fixed, function-computed or auto-measured heights. Virtualized scrolling stays smooth and accurate, and measured heights are cached and re-measured when the content resizes. This lets rich details coexist with large datasets.',
  expectedBehavior:
    'Open details with the plus button. Each panel is measured from its content, long ones scroll inside a maximum height, and adding a note grows it.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "detailRowHeight (number | function | 'auto')",
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'detailMaxHeight',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'onDetailResized',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'refreshDetailHeight',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    mountTreeDemo(target, {
      detail: {
        maxHeight: 180,
        render(container, { rowId, resized }) {
          const list = document.createElement('ul');
          const count = 1 + (rowId.length % 5);
          for (let i = 0; i < count; i++)
            list.append(
              Object.assign(document.createElement('li'), {
                textContent: `Note ${i + 1} of ${rowId}`,
              }),
            );
          const add = document.createElement('button');
          add.type = 'button';
          add.textContent = 'Add a note';
          add.addEventListener('click', () => {
            list.append(
              Object.assign(document.createElement('li'), {
                textContent: 'New note',
              }),
            );
            resized();
          });
          container.append(list, add);
        },
      },
    });
  },
} satisfies Example;
