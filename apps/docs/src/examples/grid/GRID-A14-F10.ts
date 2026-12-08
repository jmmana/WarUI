import type { Example } from '../../lib/examples.js';
import { mountEditDemo, editRows, choiceEditor } from './_demo/edit-demo.js';

const source =
  "const e = mountEditDemo(target, {\n  rows: editRows().map((r) => ({ ...r, skills: ['SQL'] })),\n  fields: [\n    { field: 'name', header: 'Name' },\n    { field: 'skills', header: 'Skills (max 3)', width: 260, editor: choiceEditor(['SQL', 'TypeScript', 'Go', 'Rust', 'Design'], { multiple: true, max: 3 }), format: (v) => (v as string[]).join(', ') },\n  ],\n});\ne.demo.button('Edit first skills', () => e.start('1', 'skills'));";

export default {
  featureId: 'GRID-A14-F10',
  title: 'Multiselect Editor',
  description:
    'Edits cells that hold several values from a list, showing the selected values as chips. It stores arrays and supports an optional maximum number of selections. Tags, roles and categories often need this.',
  expectedBehavior:
    'The popup list has a checkbox on each option. Selected items show as removable chips. When the maximum is reached, the remaining options are disabled. The committed value is an array in selection order.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "editor: 'multiselect'",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'editorParams.options',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'editorParams.maxSelections',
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
      rows: editRows().map((r) => ({ ...r, skills: ['SQL'] })),
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'skills',
          header: 'Skills (max 3)',
          width: 260,
          editor: choiceEditor(['SQL', 'TypeScript', 'Go', 'Rust', 'Design'], {
            multiple: true,
            max: 3,
          }),
          format: (v) => (v as string[]).join(', '),
        },
      ],
    });
    e.demo.button('Edit first skills', () => e.start('1', 'skills'));
  },
} satisfies Example;
