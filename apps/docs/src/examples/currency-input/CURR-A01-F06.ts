import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A01-F06',
  'Symbol display modes',
  'Show a symbol, narrow symbol, code or full name.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['currency', 'CAD'],
        ['value', '10'],
      ],
    ],
    controls: [
      {
        name: 'display',
        label: 'Display',
        type: 'select',
        default: 'code',
        options: ['code', 'symbol', 'narrowSymbol', 'name'].map((v) => ({
          value: v,
          label: v,
        })),
      },
    ],
    props: (v) => ({ currencyDisplay: String(v['display']) as never }),
    readout: state,
    check: { expect: 'shown=CAD' },
  },
);
