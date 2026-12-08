import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A02-F02',
  'Grouping separators',
  'Thousands follow the locale, including the Indian grouping, or can be turned off or replaced.',
  {
    fields: [
      [
        ['locale', 'en-IN'],
        ['currency', 'INR'],
        ['value', '12345678'],
      ],
    ],
    controls: [
      {
        name: 'grouping',
        label: 'Grouping',
        type: 'select',
        default: '',
        options: ['', 'none'].map((v) => ({ value: v, label: v })),
      },
    ],
    props: (v) => ({ grouping: String(v['grouping']) as never }),
    readout: state,
    check: { expect: '₹1,23,45,678.00' },
  },
);
