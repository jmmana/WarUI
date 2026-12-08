import type { Example } from '../../lib/examples.js';
import { mountEditDemo, editRows } from './_demo/edit-demo.js';

const source =
  "const e = mountEditDemo(target, {\n  rows: editRows().map((r) => ({ ...r, notes: `Notes for ${r.name}` })),\n  fields: [\n    { field: 'name', header: 'Name' },\n    {\n      field: 'notes',\n      header: 'Notes (Shift+Enter adds a line)',\n      width: 320,\n      editor: ({ doc, value, label }) => {\n        const wrap = doc.createElement('div');\n        const text = doc.createElement('textarea');\n        text.rows = 4;\n        text.maxLength = 120;\n        text.value = String(value);\n        text.setAttribute('aria-label', label);\n        const left = doc.createElement('div');\n        const count = () => (left.textContent = `${120 - text.value.length} characters left`);\n        text.addEventListener('input', count);\n        count();\n        wrap.append(text, left);\n        return { element: wrap, read: () => ({ ok: true, value: text.value }), focus: () => text.focus() };\n      },\n    },\n  ],\n});\ne.demo.button('Edit first note', () => e.start('1', 'notes'));";

export default {
  featureId: 'GRID-A14-F08',
  title: 'Textarea Editor',
  description:
    'A multi-line editor for long text. It can open inside the cell or as a popup larger than the cell. The keys that insert a newline and the keys that commit must be configurable, because Enter cannot do both.',
  expectedBehavior:
    'The popup textarea opens anchored to the cell and stays within the viewport. Pressing the configured newline key inserts a line break. The commit key saves the value. A character counter shows the remaining characters.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "editor: 'textarea'",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'editorParams.popup',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'editorParams.rows',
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
      rows: editRows().map((r) => ({ ...r, notes: `Notes for ${r.name}` })),
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'notes',
          header: 'Notes (Shift+Enter adds a line)',
          width: 320,
          editor: ({ doc, value, label }) => {
            const wrap = doc.createElement('div');
            const text = doc.createElement('textarea');
            text.rows = 4;
            text.maxLength = 120;
            text.value = String(value);
            text.setAttribute('aria-label', label);
            const left = doc.createElement('div');
            const count = () =>
              (left.textContent = `${120 - text.value.length} characters left`);
            text.addEventListener('input', count);
            count();
            wrap.append(text, left);
            return {
              element: wrap,
              read: () => ({ ok: true, value: text.value }),
              focus: () => text.focus(),
            };
          },
        },
      ],
    });
    e.demo.button('Edit first note', () => e.start('1', 'notes'));
  },
} satisfies Example;
