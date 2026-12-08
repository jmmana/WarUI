import { createCurrencyColumn } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const ccy = createCurrencyColumn({ currencyField: 'ccy', currencyDisplay: 'symbol', minorUnits: false });
ccy.getDisplay(125000, { ccy: 'JPY' }).text; // ¥125,000`;

interface Invoice {
  id: string;
  customer: string;
  ccy: string;
  /** Major units. */
  amount: number;
}

const invoices: Invoice[] = [
  { id: '1', customer: 'Acme GmbH', ccy: 'EUR', amount: 1234.5 },
  { id: '2', customer: 'Globex', ccy: 'USD', amount: 99.99 },
  { id: '3', customer: 'Tokyo Ltd', ccy: 'JPY', amount: 125000 },
  { id: '4', customer: 'Kuwait Oil', ccy: 'KWD', amount: 12.345 },
  { id: '5', customer: 'Refund Co', ccy: 'EUR', amount: -45 },
  { id: '6', customer: 'Unknown Inc', ccy: 'ZZZ1', amount: 7 },
];

const exponent = (code: string): number =>
  code === 'JPY' ? 0 : code === 'KWD' ? 3 : 2;

export default {
  featureId: 'GRID-A07-F05',
  title: 'Currency column type',
  description:
    'A currency column with a fixed code or a per-row code, ISO minor-unit digits and an optional minor-unit storage mode.',
  expectedBehavior:
    'JPY rows show no decimals, EUR and USD two and KWD three. Minor-unit storage divides stored integers by the currency exponent before display. Invalid codes show the raw number with a warning icon.',
  controls: [
    {
      name: 'source',
      label: 'Currency source',
      type: 'select',
      default: 'field',
      options: [
        { value: 'field', label: 'Per row (currencyField)' },
        { value: 'fixed', label: 'Fixed (EUR)' },
      ],
    },
    {
      name: 'display',
      label: 'Currency display',
      type: 'select',
      default: 'symbol',
      options: [
        { value: 'symbol', label: 'symbol' },
        { value: 'code', label: 'code' },
        { value: 'name', label: 'name' },
        { value: 'narrowSymbol', label: 'narrowSymbol' },
      ],
    },
    {
      name: 'locale',
      label: 'Locale',
      type: 'select',
      default: 'en-US',
      options: [
        { value: 'en-US', label: 'en-US' },
        { value: 'de-DE', label: 'de-DE' },
        { value: 'ja-JP', label: 'ja-JP' },
      ],
    },
    {
      name: 'minor',
      label: 'Amounts in minor units',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'createCurrencyColumn',
      description: 'Creates the currency column behaviour.',
    },
    {
      kind: 'Property',
      name: 'currencyField',
      description: 'Row field that holds the ISO 4217 code.',
    },
    {
      kind: 'Property',
      name: 'minorUnits',
      description: 'Stored integers are minor units.',
    },
    {
      kind: 'Method',
      name: 'minorToDecimal',
      description: 'Exact string conversion from minor units.',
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
    const minor = values.minor === true;
    const fixed = values.source === 'fixed';
    const column = createCurrencyColumn({
      ...(fixed ? { currency: 'EUR' } : { currencyField: 'ccy' }),
      currencyDisplay: String(values.display) as 'symbol',
      locale: String(values.locale),
      currencySign: 'accounting',
      minorUnits: minor,
      onWarning: () => undefined,
    });
    const rows = invoices.map((r) => ({
      ...r,
      amount: minor
        ? Math.round(r.amount * 10 ** exponent(fixed ? 'EUR' : r.ccy))
        : r.amount,
    }));
    mountGridDemo(target, {
      label: 'Invoices',
      data: rows,
      gridOptions: { getRowId: (r: Invoice) => r.id },
      columns: [
        { id: 'customer', header: 'Customer', field: 'customer' },
        { id: 'ccy', header: 'Code', field: 'ccy' },
        {
          id: 'stored',
          header: 'Stored value',
          field: 'amount',
          sortable: true,
        },
        {
          id: 'amount',
          header: 'Amount',
          valueGetter: (row: Invoice) => {
            const d = column.getDisplay(
              row.amount,
              row as unknown as Record<string, unknown>,
            );
            return d.icon ? `${d.text} ${d.icon}` : d.text;
          },
        },
      ],
    });
  },
} satisfies Example;
