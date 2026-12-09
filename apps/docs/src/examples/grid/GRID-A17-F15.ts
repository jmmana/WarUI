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
const addCode = (title: string, initial = '') => {
  const pre = panel.appendChild(document.createElement('pre'));
  pre.setAttribute('aria-label', title);
  pre.textContent = initial;
  return pre;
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
  defaultExpandedLevel: 1,
  persistence: {
    key: 'war-grid-demo-tree',
    adapter: {
      get: (k) => localStorage.getItem(k),
      set: (k, v) => localStorage.setItem(k, v),
    },
  },
};
target.append(warGrid, panel);
const out = addCode('Expansion state');
warGrid.treeApi!.on(
  'expansionStateChanged',
  (state) => (out.textContent = JSON.stringify(state)),
);
void warGrid
  .treeApi!.restore()
  .then(
    () =>
      (out.textContent = JSON.stringify(warGrid.treeApi!.getExpansionState())),
  );
addButton('Forget saved state', () =>
  localStorage.removeItem('war-grid-demo-tree'),
);
`;

export default {
  featureId: 'GRID-A17-F15',
  title: 'Expansion state persistence',
  description:
    'Serializes the tree expansion state and the open detail state into a compact object keyed by stable row ids. Applications can save it to storage or a URL and restore it later. Restoring tolerates missing ids and lazily loaded paths.',
  expectedBehavior:
    'The open nodes are saved to this browser after each change, so reloading the page restores them.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'getExpansionState',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'setExpansionState',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: "expansionStatePersistence ('none' | 'localStorage' | 'sessionStorage' | custom adapter)",
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'persistenceKey',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { kit, demo } = mountTreeDemo(target, {
      tree: {
        defaultExpandedLevel: 1,
        persistence: {
          key: 'war-grid-demo-tree',
          adapter: {
            get: (k) => localStorage.getItem(k),
            set: (k, v) => localStorage.setItem(k, v),
          },
        },
      },
    });
    const out = demo.code('Expansion state');
    kit.on(
      'expansionStateChanged',
      (state) => (out.textContent = JSON.stringify(state)),
    );
    void kit
      .restore()
      .then(() => (out.textContent = JSON.stringify(kit.getExpansionState())));
    demo.button('Forget saved state', () =>
      localStorage.removeItem('war-grid-demo-tree'),
    );
  },
} satisfies Example;
