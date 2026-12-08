import type { Example } from '../../lib/examples.js';
import { applyEditMask } from '@warlockcode/warui-core';
import { mountEditDemo, editRows, inputEditor } from './_demo/edit-demo.js';

const source =
  "let raw = false;\nconst e = mountEditDemo(target, {\n  rows: editRows().map((r) => ({ ...r, code: '(555) 010-000' })),\n  fields: [\n    { field: 'name', header: 'Name' },\n    {\n      field: 'code',\n      header: 'Phone (999) 999-999',\n      width: 220,\n      editor: (context) => {\n        const handle = inputEditor({ inputmode: 'numeric' }, (t) => {\n          const mask = applyEditMask(t, '(999) 999-999');\n          return mask.complete ? { ok: true, value: raw ? mask.raw : mask.masked } : { ok: false, error: 'Incomplete number' };\n        })(context);\n        const input = handle.element as HTMLInputElement;\n        input.addEventListener('input', () => (input.value = applyEditMask(input.value, '(999) 999-999').masked));\n        return handle;\n      },\n    },\n  ],\n});\ne.demo.toggle('Store raw digits', false, (on) => (raw = on));\ne.demo.button('Edit first phone', () => e.start('1', 'code'));";

export default {
  featureId: 'GRID-A14-F30',
  title: 'Masked input editor',
  description:
    'Text editors accept a pattern mask built from tokens for digits, letters, alphanumerics and optional characters, and insert fixed characters such as dashes, spaces or parentheses automatically while typing. The same mask can format the displayed value, and a setting decides whether the record stores the raw characters or the masked text. This merges three ideas from the comparison: a masked input editor, an input mask editor and input pattern masks.',
  expectedBehavior:
    'Typing digits fills the mask and skips literals; letters in a digit slot are rejected; the record panel shows raw or masked values according to the mode.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "columns[].editor = 'mask'",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'mask',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'maskStore',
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
    let raw = false;
    const e = mountEditDemo(target, {
      rows: editRows().map((r) => ({ ...r, code: '(555) 010-000' })),
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'code',
          header: 'Phone (999) 999-999',
          width: 220,
          editor: (context) => {
            const handle = inputEditor({ inputmode: 'numeric' }, (t) => {
              const mask = applyEditMask(t, '(999) 999-999');
              return mask.complete
                ? { ok: true, value: raw ? mask.raw : mask.masked }
                : { ok: false, error: 'Incomplete number' };
            })(context);
            const input = handle.element as HTMLInputElement;
            input.addEventListener(
              'input',
              () =>
                (input.value = applyEditMask(
                  input.value,
                  '(999) 999-999',
                ).masked),
            );
            return handle;
          },
        },
      ],
    });
    e.demo.toggle('Store raw digits', false, (on) => (raw = on));
    e.demo.button('Edit first phone', () => e.start('1', 'code'));
  },
} satisfies Example;
