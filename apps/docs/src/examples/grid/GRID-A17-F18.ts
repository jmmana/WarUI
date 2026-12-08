import type { Example } from '../../lib/examples.js';
import { mountTreeDemo } from './_demo/tree-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  defineWarGrid,
  type WarGridColumn,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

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
const paths = [
  'src/app/main.ts',
  'src/app/menu.ts',
  'src/lib//date.ts',
  'src/index.ts',
  'docs/intro.md',
  'docs/api/grid.md',
  'README.md',
];
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Organization';
warGrid.rowData = paths.map((path, i) => ({
  id: path,
  name: path.split('/').pop()!,
  owner: 'Ada',
  size: 3 + i,
}));
warGrid.columns = treeColumns;
warGrid.treeData = {
  getParentId: (row: any) => row.parentId,
  getDataPath: (row) => row.id,
  defaultExpandedLevel: 3,
};
target.append(warGrid);
addButton('Add a record for src/app', () =>
  warGrid.treeApi!.applyTransaction({
    add: [{ id: 'src/app', name: 'app (documented)', owner: 'Celia', size: 0 }],
  }),
);
`;

export default {
  featureId: 'GRID-A17-F18',
  title: 'Tree from path strings',
  description:
    "Builds a hierarchy from records containing a path array or a delimited string, such as 'src/app/main.ts'. Intermediate nodes that have no record of their own are created automatically. This is useful for file lists and dotted keys.",
  expectedBehavior:
    'The tree is built from file paths; folders without a record of their own are created automatically.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "treeDataMode:'path'",
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'getDataPath',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'pathSeparator',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'autoCreateFillerNodes',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const paths = [
      'src/app/main.ts',
      'src/app/menu.ts',
      'src/lib//date.ts',
      'src/index.ts',
      'docs/intro.md',
      'docs/api/grid.md',
      'README.md',
    ];
    const { kit, demo } = mountTreeDemo(target, {
      tree: {
        rows: paths.map((path, i) => ({
          id: path,
          name: path.split('/').pop()!,
          owner: 'Ada',
          size: 3 + i,
        })),
        getDataPath: (row) => row.id,
        defaultExpandedLevel: 3,
      },
    });
    demo.button('Add a record for src/app', () =>
      kit.applyTransaction({
        add: [
          { id: 'src/app', name: 'app (documented)', owner: 'Celia', size: 0 },
        ],
      }),
    );
  },
} satisfies Example;
