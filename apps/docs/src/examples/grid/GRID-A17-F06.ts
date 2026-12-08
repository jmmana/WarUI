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
const panel = target.appendChild(document.createElement('div'));
const addLog = (label = 'Event log', _title?: string) => {
  const list = panel.appendChild(document.createElement('ol'));
  list.setAttribute('aria-label', label);
  return {
    element: list,
    add: (message: string) =>
      (list.appendChild(document.createElement('li')).textContent = message),
    clear: () => list.replaceChildren(),
    get size() {
      return list.children.length;
    },
  };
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
let fail = false;
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Organization';
warGrid.rowData = ['Documents', 'Pictures', 'Empty'].map((name) => ({
  id: name,
  name,
  owner: 'Ada',
  size: 0,
  folder: true,
}));
warGrid.columns = treeColumns;
warGrid.treeData = {
  getParentId: (row: any) => row.parentId,
  defaultExpandedLevel: 1,
  isRowExpandable: (row) => row.folder === true,
  loadChildren: (row) =>
    new Promise((resolve, reject) =>
      setTimeout(() => {
        log?.add(\`loadChildren(\${row.name})\`);
        if (fail) {
          fail = false;
          reject(new Error('offline'));
        } else
          resolve(
            row.name === 'Empty'
              ? []
              : [1, 2, 3].map((n) => ({
                  id: \`\${row.id}/\${n}\`,
                  name: \`\${row.name} file \${n}\`,
                  owner: 'Bruno',
                  size: n * 4,
                })),
          );
      }, 300),
    ),
};
target.append(warGrid, panel);
const log = addLog('Requests');
addButton('Fail the next request', () => (fail = true));
`;

export default {
  featureId: 'GRID-A17-F06',
  title: 'Lazy loading of children',
  description:
    "Loads a node's children on demand the first time it is expanded, using an async callback. The node shows a loading indicator while waiting and offers an error state with retry if the load fails. This keeps initial payloads small for large or server-backed hierarchies.",
  expectedBehavior:
    'Folders load their files when first opened. Fail the next request to see the error row and retry it; Empty has no files and loses its toggle.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'treeLazyLoad',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'isRowExpandable',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'loadChildren(row) => Promise',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'onChildrenLoaded',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let fail = false;
    const { demo } = mountTreeDemo(target, {
      tree: {
        rows: ['Documents', 'Pictures', 'Empty'].map((name) => ({
          id: name,
          name,
          owner: 'Ada',
          size: 0,
          folder: true,
        })),
        defaultExpandedLevel: 1,
        isRowExpandable: (row) => row.folder === true,
        loadChildren: (row) =>
          new Promise((resolve, reject) =>
            setTimeout(() => {
              log?.add(`loadChildren(${row.name})`);
              if (fail) {
                fail = false;
                reject(new Error('offline'));
              } else
                resolve(
                  row.name === 'Empty'
                    ? []
                    : [1, 2, 3].map((n) => ({
                        id: `${row.id}/${n}`,
                        name: `${row.name} file ${n}`,
                        owner: 'Bruno',
                        size: n * 4,
                      })),
                );
            }, 300),
          ),
      },
    });
    const log = demo.log('Requests');
    demo.button('Fail the next request', () => (fail = true));
  },
} satisfies Example;
