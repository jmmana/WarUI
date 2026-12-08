import type { Example } from '../../lib/examples.js';
import { mountEditDemo, choiceEditor } from './_demo/edit-demo.js';

const source =
  "const e = mountEditDemo(target, {\n  fields: [\n    { field: 'name', header: 'Name' },\n    { field: 'gender', header: 'Gender', editor: choiceEditor(['female', 'male', 'other']) },\n  ],\n});\ne.demo.button('Edit first gender', () => e.start('1', 'gender'));";

export default {
  featureId: 'GRID-A14-F61',
  title: 'Inline radio button choice editor',
  description:
    'A choice column can be edited with radio buttons showing all options inside the cell, so a single click selects and commits a value without opening a drop-down. It suits columns with two to five short options; when the cell is too narrow it falls back to a select.',
  expectedBehavior:
    'Clicking a radio commits the value; narrowing the column switches to a select.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "columns[].editor = 'radio'",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'options',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'layout',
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
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'gender',
          header: 'Gender',
          editor: choiceEditor(['female', 'male', 'other']),
        },
      ],
    });
    e.demo.button('Edit first gender', () => e.start('1', 'gender'));
  },
} satisfies Example;
