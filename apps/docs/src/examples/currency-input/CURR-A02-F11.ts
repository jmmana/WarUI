import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A02-F11',
  'Placeholder and zero display',
  'Empty shows a placeholder; zero can show as 0.00, a dash or nothing, and stays different from empty.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['placeholder', '$0.00'],
        ['value', '0'],
      ],
    ],
    controls: [
      {
        name: 'zero',
        label: 'Zero',
        type: 'select',
        default: 'dash',
        options: ['dash', '', 'empty'].map((v) => ({ value: v, label: v })),
      },
    ],
    props: (v) => ({ zeroDisplay: String(v['zero']) as never }),
    readout: state,
    check: { expect: 'value=0 shown=—' },
  },
);
