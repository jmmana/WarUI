import type { Example } from '../../lib/examples.js';
import { mountTreeDemo } from './_demo/tree-demo.js';

const source =
  "import { mountTreeDemo } from './_demo/tree-demo.js';\n\n    let fail = false;\n    const { demo } = mountTreeDemo(target, {\n      detail: {\n        estimatedHeight: 90,\n        load: (rowId) =>\n          new Promise((resolve, reject) =>\n            setTimeout(() => {\n              log?.add(`load ${rowId}`);\n              if (fail) {\n                fail = false;\n                reject(new Error('Server unavailable'));\n              } else resolve([`Review of ${rowId}`, 'Goals for the quarter', 'Last one to one']);\n            }, 500),\n          ),\n        render(container, { data }) {\n          for (const text of data as string[]) container.append(Object.assign(document.createElement('p'), { textContent: text }));\n        },\n      },\n    });\n    const log = demo.log('Requests');\n    demo.button('Fail the next request', () => (fail = true));";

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
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'detailLoadingRenderer',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'detailErrorRenderer',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'detailCachePolicy',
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
