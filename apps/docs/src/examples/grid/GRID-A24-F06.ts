import { createCurrencyFormatting, createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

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
  controls: [],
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
  render(target) {
    const doc = target.ownerDocument;
    let tag = 'en-US';
    let display = 'symbol';
    let sign = 'standard';
    let perRow = true;
    const create = () =>
      createCurrencyFormatting({
        locale: tag,
        currencyDisplay: display as 'symbol',
        currencySign: sign as 'standard',
        columns: [
          perRow
            ? { id: 'amount', currencyField: 'currency' }
            : { id: 'amount', currency: 'EUR' },
        ],
      });
    let fmt = create();
    type Row = (typeof rows)[number];
    const grid = createGrid<Row>({
      batching: 'sync',
      getRowId: (row) => String(row.id),
      defaultColDef: { sortable: true },
      rows,
      columns: [
        { id: 'amount', field: 'amount', header: 'Amount', width: 220 },
        {
          id: 'currency',
          header: 'Currency',
          valueGetter: (row) => (perRow ? row.currency : 'EUR'),
        },
      ],
    });
    const demo = mountGridDemo<Row>(target, {
      grid,
      label: 'Expenses',
      height: 300,
      renderCell(host, row, columnId, value) {
        if (columnId !== 'amount') return false;
        fmt.renderCell('amount', host, value, row);
        for (const name of ['aria-label', 'aria-description']) {
          const text = host.getAttribute(name);
          if (text === null) host.parentElement?.removeAttribute(name);
          else host.parentElement?.setAttribute(name, text);
          host.removeAttribute(name);
        }
        return true;
      },
    });
    const totals = doc.createElement('ul');
    totals.setAttribute('aria-label', 'Totals');
    demo.box('Totals').append(totals);
    const update = () => {
      fmt = create();
      demo.refresh();
      totals.replaceChildren(
        ...fmt.total('amount', rows).map((t) => {
          const li = doc.createElement('li');
          li.textContent = `${t.currency}: ${t.text}`;
          return li;
        }),
      );
    };
    const pick = (
      label: string,
      values: string[],
      set: (value: string) => void,
    ) =>
      demo.select(
        label,
        values.map((v) => [v, v] as const),
        (value) => {
          set(value);
          update();
        },
        values[0],
      );
    pick('Locale', ['en-US', 'de-DE', 'ja-JP'], (v) => (tag = v));
    pick(
      'currencyDisplay',
      ['symbol', 'narrowSymbol', 'code', 'name'],
      (v) => (display = v),
    );
    pick('currencySign', ['standard', 'accounting'], (v) => (sign = v));
    demo.toggle('Per-row currency field', perRow, (on) => {
      perRow = on;
      update();
    });
    update();
  },
} satisfies Example;
