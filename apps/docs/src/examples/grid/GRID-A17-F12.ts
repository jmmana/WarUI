import type { Example } from '../../lib/examples.js';
import { mountTreeDemo } from './_demo/tree-demo.js';

const source =
  "import { mountTreeDemo } from './_demo/tree-demo.js';\n\n    mountTreeDemo(target, {\n      detail: {\n        maxHeight: 180,\n        render(container, { rowId, resized }) {\n          const list = document.createElement('ul');\n          const count = 1 + (rowId.length % 5);\n          for (let i = 0; i < count; i++) list.append(Object.assign(document.createElement('li'), { textContent: `Note ${i + 1} of ${rowId}` }));\n          const add = document.createElement('button');\n          add.type = 'button';\n          add.textContent = 'Add a note';\n          add.addEventListener('click', () => {\n            list.append(Object.assign(document.createElement('li'), { textContent: 'New note' }));\n            resized();\n          });\n          container.append(list, add);\n        },\n      },\n    });";

export default {
  featureId: 'GRID-A17-F12',
  title: 'Variable detail heights with virtualization',
  description:
    'Detail panels can have fixed, function-computed or auto-measured heights. Virtualized scrolling stays smooth and accurate, and measured heights are cached and re-measured when the content resizes. This lets rich details coexist with large datasets.',
  expectedBehavior:
    'Open details with the plus button. Each panel is measured from its content, long ones scroll inside a maximum height, and adding a note grows it.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "detailRowHeight (number | function | 'auto')",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'detailMaxHeight',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'onDetailResized',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'refreshDetailHeight',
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
        maxHeight: 180,
        render(container, { rowId, resized }) {
          const list = document.createElement('ul');
          const count = 1 + (rowId.length % 5);
          for (let i = 0; i < count; i++)
            list.append(
              Object.assign(document.createElement('li'), {
                textContent: `Note ${i + 1} of ${rowId}`,
              }),
            );
          const add = document.createElement('button');
          add.type = 'button';
          add.textContent = 'Add a note';
          add.addEventListener('click', () => {
            list.append(
              Object.assign(document.createElement('li'), {
                textContent: 'New note',
              }),
            );
            resized();
          });
          container.append(list, add);
        },
      },
    });
  },
} satisfies Example;
