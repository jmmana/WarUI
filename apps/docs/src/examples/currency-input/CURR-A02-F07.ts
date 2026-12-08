import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A02-F07',
  'Decimal padding and trimming',
  'Missing decimals are padded on leaving the field, or trailing zeros trimmed.',
  {
    fields: [[['locale', 'en-US']]],
    controls: [
      { name: 'trim', label: 'Trim zeros', type: 'checkbox', default: false },
    ],
    props: (v) => ({ trimZeros: Boolean(v['trim']) }),
    readout: state,
    check: { type: '5', expect: 'shown=$5.00' },
  },
);
