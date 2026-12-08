import type { Example } from '../../lib/examples.js';
import { mountTreeDemo } from './_demo/tree-demo.js';

const source =
  "import { mountTreeDemo } from './_demo/tree-demo.js';\n\n    const paths = ['src/app/main.ts', 'src/app/menu.ts', 'src/lib//date.ts', 'src/index.ts', 'docs/intro.md', 'docs/api/grid.md', 'README.md'];\n    const { kit, demo } = mountTreeDemo(target, {\n      tree: {\n        rows: paths.map((path, i) => ({ id: path, name: path.split('/').pop()!, owner: 'Ada', size: 3 + i })),\n        getDataPath: (row) => row.id,\n        defaultExpandedLevel: 3,\n      },\n    });\n    demo.button('Add a record for src/app', () => kit.applyTransaction({ add: [{ id: 'src/app', name: 'app (documented)', owner: 'Celia', size: 0 }] }));";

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
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'getDataPath',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'pathSeparator',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'autoCreateFillerNodes',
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
