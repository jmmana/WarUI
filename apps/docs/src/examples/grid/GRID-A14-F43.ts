import type { Example } from '../../lib/examples.js';
import { mountEditDemo, editRows, inputEditor } from './_demo/edit-demo.js';

const source =
  "const options = new Set(['Design', 'Sales', 'Support']);\nconst e = mountEditDemo(target, {\n  rows: editRows().map((r) => ({ ...r, team: 'Sales' })),\n  fields: [\n    { field: 'name', header: 'Name' },\n    {\n      field: 'team',\n      header: 'Team',\n      editor: (context) => {\n        const handle = inputEditor()(context);\n        const input = handle.element as HTMLInputElement;\n        const list = context.doc.createElement('datalist');\n        list.id = 'team-options';\n        list.append(...[...options].map((o) => new Option(o, o)));\n        input.setAttribute('list', list.id);\n        const hint = context.doc.createElement('div');\n        input.addEventListener('input', () => (hint.textContent = options.has(input.value) ? '' : `Enter creates '${input.value}'`));\n        const wrap = context.doc.createElement('div');\n        wrap.append(input, list, hint);\n        return {\n          element: wrap,\n          focus: () => input.focus(),\n          read: () => {\n            const value = input.value.trim();\n            if (!value) return { ok: false, error: 'Choose or type a team' };\n            options.add(value);\n            return { ok: true, value };\n          },\n        };\n      },\n    },\n  ],\n});\ne.demo.button('Edit first team', () => e.start('1', 'team'));";

export default {
  featureId: 'GRID-A14-F43',
  title: 'Combobox editor that accepts new options',
  description:
    "A combobox editor lets users type a value that is not in the list; on Enter the value is added to the column's options and saved. An optional callback can validate the value or persist it to the server first.",
  expectedBehavior:
    'Typing a new name shows a "Create \'X\'" item; Enter adds it and stores it in the cell; it appears for other rows too.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "columns[].editor = 'combo'",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'allowNewOptions',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'onNewOption(value)',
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
    const options = new Set(['Design', 'Sales', 'Support']);
    const e = mountEditDemo(target, {
      rows: editRows().map((r) => ({ ...r, team: 'Sales' })),
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'team',
          header: 'Team',
          editor: (context) => {
            const handle = inputEditor()(context);
            const input = handle.element as HTMLInputElement;
            const list = context.doc.createElement('datalist');
            list.id = 'team-options';
            list.append(...[...options].map((o) => new Option(o, o)));
            input.setAttribute('list', list.id);
            const hint = context.doc.createElement('div');
            input.addEventListener(
              'input',
              () =>
                (hint.textContent = options.has(input.value)
                  ? ''
                  : `Enter creates '${input.value}'`),
            );
            const wrap = context.doc.createElement('div');
            wrap.append(input, list, hint);
            return {
              element: wrap,
              focus: () => input.focus(),
              read: () => {
                const value = input.value.trim();
                if (!value)
                  return { ok: false, error: 'Choose or type a team' };
                options.add(value);
                return { ok: true, value };
              },
            };
          },
        },
      ],
    });
    e.demo.button('Edit first team', () => e.start('1', 'team'));
  },
} satisfies Example;
