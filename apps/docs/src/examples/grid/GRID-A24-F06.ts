import { createCurrencyFormatting } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `const fmt = createCurrencyFormatting({
  columns: [{ id: 'amount', currencyField: 'currency' }],
});
fmt.renderCell('amount', cell, 12, row);
fmt.total('amount', rows);`;

const codes = ['EUR', 'USD', 'JPY', 'BHD'];
const rows = Array.from({ length: 30 }, (_, i) => ({
  id: i + 1,
  amount: (i % 5 === 0 ? -1 : 1) * (10 + i * 7.5),
  currency: codes[i % codes.length] as string,
}));

export default {
  featureId: 'GRID-A24-F06',
  title: 'Currency formatting with per-row codes',
  description:
    'Format amounts with a fixed ISO 4217 code or a code from another field.',
  expectedBehavior:
    'JPY shows 0 decimals and BHD 3. Per-row currencies give one footer total per currency.',
  controls: [
    {
      name: 'locale',
      label: 'Locale',
      type: 'select',
      default: 'en-US',
      options: ['en-US', 'de-DE', 'ja-JP'].map((value) => ({
        value,
        label: value,
      })),
    },
    {
      name: 'display',
      label: 'currencyDisplay',
      type: 'select',
      default: 'symbol',
      options: ['symbol', 'narrowSymbol', 'code', 'name'].map((value) => ({
        value,
        label: value,
      })),
    },
    {
      name: 'sign',
      label: 'currencySign',
      type: 'select',
      default: 'standard',
      options: ['standard', 'accounting'].map((value) => ({
        value,
        label: value,
      })),
    },
    {
      name: 'perRow',
      label: 'Per-row currency field',
      type: 'checkbox',
      default: true,
    },
  ],
  api: [
    {
      kind: 'Function',
      name: 'createCurrencyFormatting',
      description: 'Creates currency display helpers.',
    },
    {
      kind: 'Property',
      name: 'currencyField',
      description: 'Row field holding the ISO 4217 code.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const perRow = values.perRow === true;
    const fmt = createCurrencyFormatting({
      locale: String(values.locale),
      currencyDisplay: String(values.display) as 'symbol',
      currencySign: String(values.sign) as 'standard',
      columns: [
        perRow
          ? { id: 'amount', currencyField: 'currency' }
          : { id: 'amount', currency: 'EUR' },
      ],
    });
    const table = doc.createElement('table');
    table.setAttribute('aria-label', 'Expenses');
    const head = table.createTHead().insertRow();
    for (const label of ['Amount', 'Currency']) {
      const th = doc.createElement('th');
      th.scope = 'col';
      th.textContent = label;
      head.append(th);
    }
    const body = table.createTBody();
    for (const row of rows) {
      const tr = body.insertRow();
      fmt.renderCell('amount', tr.insertCell(), row.amount, row);
      tr.insertCell().textContent = perRow ? row.currency : 'EUR';
    }
    const footer = doc.createElement('ul');
    footer.setAttribute('aria-label', 'Totals');
    for (const t of fmt.total('amount', rows)) {
      const li = doc.createElement('li');
      li.textContent = `${t.currency}: ${t.text}`;
      footer.append(li);
    }
    target.append(table, footer);
  },
} satisfies Example;
