import type { Example } from '../../lib/examples.js';
import { mountTreeDemo } from './_demo/tree-demo.js';

const source =
  "import { mountTreeDemo } from './_demo/tree-demo.js';\n\n    let fail = false;\n    const { demo } = mountTreeDemo(target, {\n      tree: {\n        rows: ['Documents', 'Pictures', 'Empty'].map((name) => ({ id: name, name, owner: 'Ada', size: 0, folder: true })),\n        defaultExpandedLevel: 1,\n        isRowExpandable: (row) => row.folder === true,\n        loadChildren: (row) =>\n          new Promise((resolve, reject) =>\n            setTimeout(() => {\n              log?.add(`loadChildren(${row.name})`);\n              if (fail) {\n                fail = false;\n                reject(new Error('offline'));\n              } else\n                resolve(row.name === 'Empty' ? [] : [1, 2, 3].map((n) => ({ id: `${row.id}/${n}`, name: `${row.name} file ${n}`, owner: 'Bruno', size: n * 4 })));\n            }, 300),\n          ),\n      },\n    });\n    const log = demo.log('Requests');\n    demo.button('Fail the next request', () => (fail = true));";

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
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'isRowExpandable',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'loadChildren(row) => Promise',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'onChildrenLoaded',
      description: 'Specified surface; shown here with the headless kit.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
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
