import type { Example } from '../../lib/examples.js';
import { parseCurrencyEdit } from '@warlockcode/warui-core';
import { mountEditDemo, editRows, inputEditor } from './_demo/edit-demo.js';

const source =
  "const money = (currency: string) =>\n  inputEditor({ inputmode: 'decimal', placeholder: currency }, (t) => parseCurrencyEdit(t, currency));\nconst format = (currency: string) => (v: unknown) => new Intl.NumberFormat('en', { style: 'currency', currency }).format(Number(v));\nconst e = mountEditDemo(target, {\n  fields: [\n    { field: 'name', header: 'Name' },\n    { field: 'balance', header: 'Balance (EUR)', editor: money('EUR'), format: format('EUR') },\n    { field: 'yen', header: 'Balance (JPY)', editor: money('JPY'), format: format('JPY') },\n  ],\n  rows: editRows().map((r) => ({ ...r, yen: Math.round(r.balance) })),\n});\ne.demo.button('Edit first amount', () => e.start('1', 'balance'));";

export default {
  featureId: 'GRID-A14-F06',
  title: 'Currency Editor',
  description:
    'Edits money values using a currency code, minor-unit precision and a locale-formatted display. It accepts plain digits while editing and shows the formatted amount afterwards. An option stores amounts as integer minor units to avoid floating-point errors.',
  expectedBehavior:
    "The editor shows the currency symbol as a prefix and accepts numeric input. The commit rounds to the currency's minor units (JPY has 0 decimals and EUR has 2). The stored value is a decimal or an integer in minor units, depending on the toggle.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "editor: 'currency'",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'editorParams.currency',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'editorParams.currencyField',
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
    const money = (currency: string) =>
      inputEditor({ inputmode: 'decimal', placeholder: currency }, (t) =>
        parseCurrencyEdit(t, currency),
      );
    const format = (currency: string) => (v: unknown) =>
      new Intl.NumberFormat('en', { style: 'currency', currency }).format(
        Number(v),
      );
    const e = mountEditDemo(target, {
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'balance',
          header: 'Balance (EUR)',
          editor: money('EUR'),
          format: format('EUR'),
        },
        {
          field: 'yen',
          header: 'Balance (JPY)',
          editor: money('JPY'),
          format: format('JPY'),
        },
      ],
      rows: editRows().map((r) => ({ ...r, yen: Math.round(r.balance) })),
    });
    e.demo.button('Edit first amount', () => e.start('1', 'balance'));
  },
} satisfies Example;
