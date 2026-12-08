import type { Example } from '../../lib/examples.js';
import { mountEditDemo, inputEditor } from './_demo/edit-demo.js';

const source =
  "let total: { textContent: string | null } | undefined;\nconst sum = (id?: string, live?: number) =>\n  String(e.store.rows().reduce((a, r) => a + (r.id === id && live !== undefined ? live : r.age), 0));\nconst e = mountEditDemo(target, {\n  fields: [\n    { field: 'name', header: 'Name' },\n    {\n      field: 'age',\n      header: 'Age',\n      editor: (context) => {\n        const handle = inputEditor({ type: 'number' }, (t) => ({ ok: true, value: Number(t) }))(context);\n        handle.element.addEventListener('input', () => {\n          total!.textContent = sum(context.row.id, Number((handle.element as HTMLInputElement).value));\n        });\n        return handle;\n      },\n    },\n  ],\n});\ntotal = e.demo.output('Live total age', sum(), 'Totals');\ne.on((event) => event === 'close' && (total!.textContent = sum()));\ne.demo.button('Edit first age', () => e.start('1', 'age'));";

export default {
  featureId: 'GRID-A14-F36',
  title: 'Live record update while typing',
  description:
    'With instant update on, each keystroke in an editor writes the value to the record immediately instead of on commit, so linked views, totals and charts update while typing. Escape restores the value from before editing started. Updates can be throttled, and validation still runs on commit.',
  expectedBehavior:
    'Typing changes the total and chart live; Escape restores the original value and the chart.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'instantUpdate',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'throttle',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'columns[].instantUpdate',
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
    let total: { textContent: string | null } | undefined;
    const sum = (id?: string, live?: number) =>
      String(
        e.store
          .rows()
          .reduce(
            (a, r) => a + (r.id === id && live !== undefined ? live : r.age),
            0,
          ),
      );
    const e = mountEditDemo(target, {
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'age',
          header: 'Age',
          editor: (context) => {
            const handle = inputEditor({ type: 'number' }, (t) => ({
              ok: true,
              value: Number(t),
            }))(context);
            handle.element.addEventListener('input', () => {
              total!.textContent = sum(
                context.row.id,
                Number((handle.element as HTMLInputElement).value),
              );
            });
            return handle;
          },
        },
      ],
    });
    total = e.demo.output('Live total age', sum(), 'Totals');
    e.on((event) => event === 'close' && (total!.textContent = sum()));
    e.demo.button('Edit first age', () => e.start('1', 'age'));
  },
} satisfies Example;
