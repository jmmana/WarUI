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
  focusMode: 'manual',
  height: 110,
  render(container, { rowId }) {
    for (const label of ['Comment', 'Follow up']) {
      const input = document.createElement('input');
      input.setAttribute('aria-label', \`\${label} for \${rowId}\`);
      input.placeholder = label;
      container.append(input, ' ');
    }
  },
};
target.append(warGrid);
`;

export default {
  featureId: 'GRID-A17-F19',
  title: 'Focus management between master and detail',
  description:
    'Defines how keyboard focus enters, moves within and leaves detail panels and nested grids. Keyboard users can then reach detail content and return to the master row predictably. This complements the treegrid model in F05.',
  expectedBehavior:
    'Press Enter on a row to open its detail and again to move into it. Escape returns to the row, and closing never loses focus.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "detailFocusMode ('manual' | 'autoFocusOnOpen')",
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'focusDetail',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'returnFocusToMaster',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'detailKeyboardShortcuts',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    mountTreeDemo(target, {
      detail: {
        focusMode: 'manual',
        height: 110,
        render(container, { rowId }) {
          for (const label of ['Comment', 'Follow up']) {
            const input = document.createElement('input');
            input.setAttribute('aria-label', `${label} for ${rowId}`);
            input.placeholder = label;
            container.append(input, ' ');
          }
        },
      },
    });
  },
} satisfies Example;
