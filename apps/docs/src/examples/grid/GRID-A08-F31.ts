import type { Example } from '../../lib/examples.js';
import { mountColumnDemo } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target);\nlet dragged = '';\nc.after(() => c.gridEl.querySelectorAll<HTMLElement>('[role=\"columnheader\"]').forEach((cell) => (cell.draggable = true)));\nc.gridEl.addEventListener('dragstart', (event) => (dragged = c.header(event) ?? ''));\nconst result = c.demo.output('Dispatched action', 'none', 'Drop targets');\nconst column = c.picker('Column');\nfor (const action of ['Group', 'Hide'] as const) {\n  const run = (id: string) => {\n    result.textContent = `${action} ${id}`;\n    if (action === 'Hide') c.layout.setVisible([id], false);\n  };\n  const button = c.demo.button(`${action} by this column`, () => run(column.value));\n  button.addEventListener('dragover', (event) => event.preventDefault());\n  button.addEventListener('drop', () => dragged && run(dragged));\n}";

export default {
  featureId: 'GRID-A08-F31',
  title: 'Column drag action targets',
  description:
    'A toolbar appears during a header drag and presents supported actions such as sort, filter, group or hide. A valid drop dispatches the same command as its keyboard equivalent.',
  expectedBehavior:
    'Dropping on Group dispatches the command once with the dragged column ID.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columnDropActions',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'canDropColumnAction',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'onColumnDropAction',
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
    const c = mountColumnDemo(target);
    let dragged = '';
    c.after(() =>
      c.gridEl
        .querySelectorAll<HTMLElement>('[role="columnheader"]')
        .forEach((cell) => (cell.draggable = true)),
    );
    c.gridEl.addEventListener(
      'dragstart',
      (event) => (dragged = c.header(event) ?? ''),
    );
    const result = c.demo.output('Dispatched action', 'none', 'Drop targets');
    const column = c.picker('Column');
    for (const action of ['Group', 'Hide'] as const) {
      const run = (id: string) => {
        result.textContent = `${action} ${id}`;
        if (action === 'Hide') c.layout.setVisible([id], false);
      };
      const button = c.demo.button(`${action} by this column`, () =>
        run(column.value),
      );
      button.addEventListener('dragover', (event) => event.preventDefault());
      button.addEventListener('drop', () => dragged && run(dragged));
    }
  },
} satisfies Example;
