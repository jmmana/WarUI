import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A01-F07',
  'Symbol position and spacing',
  'Put the symbol before or after the amount, with or without a space; the locale decides by default.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['currency', 'EUR'],
        ['value', '1200'],
        ['symbol-spacing', 'space'],
      ],
    ],
    controls: [
      {
        name: 'position',
        label: 'Position',
        type: 'select',
        default: 'after',
        options: ['after', 'before'].map((v) => ({ value: v, label: v })),
      },
    ],
    props: (v) => ({ symbolPosition: String(v['position']) as never }),
    readout: state,
    check: { expect: 'shown=1,200.00 €' },
  },
);
