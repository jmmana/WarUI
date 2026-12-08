import type { Example } from '../../lib/examples.js';
import { resolveEditorType } from '@warlockcode/warui-core';
import {
  mountEditDemo,
  editRows,
  inputEditor,
  choiceEditor,
} from './_demo/edit-demo.js';

const source =
  "const auto = (value: unknown) => {\n  const type = resolveEditorType(value);\n  if (type === 'checkbox') return choiceEditor(['true', 'false']);\n  return inputEditor({ type }, (t) => ({ ok: true, value: type === 'number' ? Number(t) : t }));\n};\nconst e = mountEditDemo(target, {\n  rows: editRows().map((r, i) => ({ ...r, value: [true, 42, '2025-03-01', 'text'][i % 4] })),\n  fields: [\n    { field: 'name', header: 'Name' },\n    { field: 'value', header: 'Mixed value', editor: (context) => auto(context.value)(context) },\n  ],\n});\nfor (const [id, kind] of [['1', 'boolean'], ['2', 'number'], ['3', 'date']]) e.demo.button(`Edit ${kind}`, () => e.start(id!, 'value'));";

export default {
  featureId: 'GRID-A14-F57',
  title: 'Value-type adaptive editor',
  description:
    "An adaptive editor picks the built-in editor per cell based on the type of the cell's value (text, number, boolean, date, list), for columns that hold mixed types such as settings or properties grids. A resolver function can override the choice.",
  expectedBehavior:
    'Booleans open a checkbox, dates a date picker, numbers a number editor.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "columns[].editor = 'auto'",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'editorResolver(row, value)',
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
    const auto = (value: unknown) => {
      const type = resolveEditorType(value);
      if (type === 'checkbox') return choiceEditor(['true', 'false']);
      return inputEditor({ type }, (t) => ({
        ok: true,
        value: type === 'number' ? Number(t) : t,
      }));
    };
    const e = mountEditDemo(target, {
      rows: editRows().map((r, i) => ({
        ...r,
        value: [true, 42, '2025-03-01', 'text'][i % 4],
      })),
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'value',
          header: 'Mixed value',
          editor: (context) => auto(context.value)(context),
        },
      ],
    });
    for (const [id, kind] of [
      ['1', 'boolean'],
      ['2', 'number'],
      ['3', 'date'],
    ])
      e.demo.button(`Edit ${kind}`, () => e.start(id!, 'value'));
  },
} satisfies Example;
