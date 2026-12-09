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
warGrid.rowData = createTree();
warGrid.columns = treeColumns;
warGrid.treeData = {
  getParentId: (row: any) => row.parentId,
  defaultExpandedLevel: 2,
};
warGrid.detail = {
  estimatedHeight: 90,
  load: (rowId) =>
    new Promise((resolve, reject) =>
      setTimeout(() => {
        log?.add(\`load \${rowId}\`);
        if (fail) {
          fail = false;
          reject(new Error('Server unavailable'));
        } else
          resolve([
            \`Review of \${rowId}\`,
            'Goals for the quarter',
            'Last one to one',
          ]);
      }, 500),
    ),
  render(container, { data }) {
    for (const text of data as string[])
      container.append(
        Object.assign(document.createElement('p'), { textContent: text }),
      );
  },
};
target.append(warGrid, panel);
const log = addLog('Requests');
addButton('Fail the next request', () => (fail = true));
`;

export default {
  featureId: 'GRID-A17-F14',
  title: 'Lazy loading detail content',
  description:
    'Detail data is fetched asynchronously the first time a detail opens. The panel shows skeleton, error and retry states, and refresh and caching policies are configurable. This avoids loading all child records up front.',
  expectedBehavior:
    'Details load on first open with a skeleton of similar height. Fail the next request to retry; loaded details are reused.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'getDetailRowData (async)',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'detailLoadingRenderer',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'detailErrorRenderer',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'detailCachePolicy',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let fail = false;
    const { demo } = mountTreeDemo(target, {
      detail: {
        estimatedHeight: 90,
        load: (rowId) =>
          new Promise((resolve, reject) =>
            setTimeout(() => {
              log?.add(`load ${rowId}`);
              if (fail) {
                fail = false;
                reject(new Error('Server unavailable'));
              } else
                resolve([
                  `Review of ${rowId}`,
                  'Goals for the quarter',
                  'Last one to one',
                ]);
            }, 500),
          ),
        render(container, { data }) {
          for (const text of data as string[])
            container.append(
              Object.assign(document.createElement('p'), { textContent: text }),
            );
        },
      },
    });
    const log = demo.log('Requests');
    demo.button('Fail the next request', () => (fail = true));
  },
} satisfies Example;
