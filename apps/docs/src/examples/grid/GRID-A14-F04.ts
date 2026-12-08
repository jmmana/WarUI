import type { Example } from '../../lib/examples.js';
import { parseTextEdit } from '@warlockcode/warui-core';
import { mountEditDemo, editRows, inputEditor } from './_demo/edit-demo.js';

const source =
  "const e = mountEditDemo(target, {\n  fields: [\n    { field: 'name', header: 'Name', editor: inputEditor({ maxlength: '30' }, (t) => ({ ok: true, value: parseTextEdit(t, { trim: true, maxLength: 30 }) })) },\n    { field: 'code', header: 'Code', editor: inputEditor({ maxlength: '6' }, (t) => ({ ok: true, value: parseTextEdit(t, { trim: true, uppercase: true, maxLength: 6 }) })) },\n  ],\n  rows: editRows().map((r) => ({ ...r, code: `C${r.id}` })),\n});\ne.demo.button('Edit first code', () => e.start('1', 'code'));";

export default {
  featureId: 'GRID-A14-F04',
  title: 'Text Editor',
  description:
    'The default single-line text editor, with options for max length, trimming, placeholder and input pattern. Most editable columns are plain text, so this editor sets the common behaviour all other editors follow.',
  expectedBehavior:
    'The editor accepts no more than maxLength characters. Leading and trailing spaces are removed on commit when trim is on. Values in the Code column are converted to uppercase on commit.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "editor: 'text'",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'editorParams.maxLength',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'editorParams.trim',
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
        {
          field: 'name',
          header: 'Name',
          editor: inputEditor({ maxlength: '30' }, (t) => ({
            ok: true,
            value: parseTextEdit(t, { trim: true, maxLength: 30 }),
          })),
        },
        {
          field: 'code',
          header: 'Code',
          editor: inputEditor({ maxlength: '6' }, (t) => ({
            ok: true,
            value: parseTextEdit(t, {
              trim: true,
              uppercase: true,
              maxLength: 6,
            }),
          })),
        },
      ],
      rows: editRows().map((r) => ({ ...r, code: `C${r.id}` })),
    });
    e.demo.button('Edit first code', () => e.start('1', 'code'));
  },
} satisfies Example;
