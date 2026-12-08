import type { Example } from '../../lib/examples.js';
import { mountTreeDemo } from './_demo/tree-demo.js';

const source =
  "import { mountTreeDemo } from './_demo/tree-demo.js';\n\n    let mode: 'ancestors' | 'ancestorsAndDescendants' | 'leavesOnly' | 'strict' = 'ancestors';\n    let query = '';\n    const frame = document.createElement('div');\n    target.append(frame);\n    const build = () => {\n      frame.replaceChildren();\n      const { kit, demo } = mountTreeDemo(frame, { tree: { treeFilterMode: mode, defaultExpandedLevel: 1 } });\n      kit.setQuickFilter(query);\n      demo.input('Filter', { type: 'search', value: query }, (value) => {\n        query = value;\n        kit.setQuickFilter(value);\n      });\n      demo.select('Mode', [['ancestors', 'Ancestors'], ['ancestorsAndDescendants', 'Ancestors and descendants'], ['leavesOnly', 'Leaves only'], ['strict', 'Strict']], (value) => {\n        mode = value as typeof mode;\n        build();\n      });\n    };\n    build();";

export default {
  featureId: 'GRID-A17-F07',
  title: 'Tree filtering that keeps ancestors visible',
  description:
    'Filters tree rows while keeping the ancestors of matching rows visible, so every match keeps its context. Optional modes also include the descendants of matches and auto-expand the paths to them. Matching text is highlighted.',
  expectedBehavior:
    'Type a name: matches keep their ancestors, shown in italics, and the matching text is highlighted. Clearing restores what was open.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "treeFilterMode ('ancestors' | 'ancestorsAndDescendants' | 'leavesOnly' | 'strict')",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'autoExpandFilteredPaths',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'quickFilterText',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'isRowFilterMatch',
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
    let mode:
      'ancestors' | 'ancestorsAndDescendants' | 'leavesOnly' | 'strict' =
      'ancestors';
    let query = '';
    const frame = document.createElement('div');
    target.append(frame);
    const build = () => {
      frame.replaceChildren();
      const { kit, demo } = mountTreeDemo(frame, {
        tree: { treeFilterMode: mode, defaultExpandedLevel: 1 },
      });
      kit.setQuickFilter(query);
      demo.input('Filter', { type: 'search', value: query }, (value) => {
        query = value;
        kit.setQuickFilter(value);
      });
      demo.select(
        'Mode',
        [
          ['ancestors', 'Ancestors'],
          ['ancestorsAndDescendants', 'Ancestors and descendants'],
          ['leavesOnly', 'Leaves only'],
          ['strict', 'Strict'],
        ],
        (value) => {
          mode = value as typeof mode;
          build();
        },
      );
    };
    build();
  },
} satisfies Example;
