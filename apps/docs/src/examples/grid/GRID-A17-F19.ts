import type { Example } from '../../lib/examples.js';
import { mountTreeDemo } from './_demo/tree-demo.js';

const source =
  "import { mountTreeDemo } from './_demo/tree-demo.js';\n\n    mountTreeDemo(target, {\n      detail: {\n        focusMode: 'manual',\n        height: 110,\n        render(container, { rowId }) {\n          for (const label of ['Comment', 'Follow up']) {\n            const input = document.createElement('input');\n            input.setAttribute('aria-label', `${label} for ${rowId}`);\n            input.placeholder = label;\n            container.append(input, ' ');\n          }\n        },\n      },\n    });";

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
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'focusDetail',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'returnFocusToMaster',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'detailKeyboardShortcuts',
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
