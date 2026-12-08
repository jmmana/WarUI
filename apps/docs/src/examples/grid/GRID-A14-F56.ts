import type { Example } from '../../lib/examples.js';
import { mountEditDemo, editRows, inputEditor } from './_demo/edit-demo.js';

const source =
  "const e = mountEditDemo(target, {\n  rows: editRows().map((r, i) => ({ ...r, progress: (i * 15) % 101 })),\n  fields: [\n    { field: 'name', header: 'Name' },\n    {\n      field: 'progress',\n      header: 'Progress',\n      width: 220,\n      format: (v) => `${'█'.repeat(Math.round(Number(v) / 10))} ${String(v)}%`,\n      editor: (context) => {\n        const handle = inputEditor({ type: 'range', min: '0', max: '100', step: '1' }, (t) => ({ ok: true, value: Number(t) }))(context);\n        handle.element.addEventListener('change', () => context.commit());\n        return handle;\n      },\n    },\n  ],\n});\ne.demo.button('Edit first progress', () => e.start('1', 'progress'));";

export default {
  featureId: 'GRID-A14-F56',
  title: 'Progress bar drag editor',
  description:
    "Cells rendered as progress bars can be edited by dragging the bar end, reusing the formatter's min and max. The value is shown while dragging and the change commits on release.",
  expectedBehavior:
    'Dragging changes the bar and value; release commits; keyboard arrows change it by one step.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "columns[].editor = 'progress'",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'min',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'max',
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
    const e = mountEditDemo(target, {
      rows: editRows().map((r, i) => ({ ...r, progress: (i * 15) % 101 })),
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'progress',
          header: 'Progress',
          width: 220,
          format: (v) =>
            `${'█'.repeat(Math.round(Number(v) / 10))} ${String(v)}%`,
          editor: (context) => {
            const handle = inputEditor(
              { type: 'range', min: '0', max: '100', step: '1' },
              (t) => ({ ok: true, value: Number(t) }),
            )(context);
            handle.element.addEventListener('change', () => context.commit());
            return handle;
          },
        },
      ],
    });
    e.demo.button('Edit first progress', () => e.start('1', 'progress'));
  },
} satisfies Example;
