import type { Example } from '../../lib/examples.js';
import { mountEditDemo, editRows, inputEditor } from './_demo/edit-demo.js';

const source =
  "let show = true;\nconst hint = (placeholder: string) => (context: Parameters<ReturnType<typeof inputEditor>>[0]) =>\n  inputEditor(show ? { placeholder } : {})(context);\nconst e = mountEditDemo(target, {\n  rows: editRows().map((r, i) => (i ? r : { ...r, name: '', company: '' })),\n  fields: [\n    { field: 'name', header: 'Name', editor: hint('Name') },\n    { field: 'company', header: 'Company', editor: hint('Where do they work?') },\n  ],\n});\ne.demo.toggle('Show placeholders', true, (on) => (show = on));\ne.demo.button('Edit empty name', () => e.start('1', 'name'));";

export default {
  featureId: 'GRID-A14-F62',
  title: 'Editor placeholder text',
  description:
    'Empty cell editors show placeholder text, by default the column header, or a per-column string such as "e.g. 0612 345 678". Placeholders are only visual and never stored.',
  expectedBehavior:
    'Empty editors show the header text or the custom hint; typing removes it.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'showPlaceholders',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'columns[].placeholder',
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
    let show = true;
    const hint =
      (placeholder: string) =>
      (context: Parameters<ReturnType<typeof inputEditor>>[0]) =>
        inputEditor(show ? { placeholder } : {})(context);
    const e = mountEditDemo(target, {
      rows: editRows().map((r, i) => (i ? r : { ...r, name: '', company: '' })),
      fields: [
        { field: 'name', header: 'Name', editor: hint('Name') },
        {
          field: 'company',
          header: 'Company',
          editor: hint('Where do they work?'),
        },
      ],
    });
    e.demo.toggle('Show placeholders', true, (on) => (show = on));
    e.demo.button('Edit empty name', () => e.start('1', 'name'));
  },
} satisfies Example;
