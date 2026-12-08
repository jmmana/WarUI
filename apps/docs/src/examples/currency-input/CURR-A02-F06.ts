import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A02-F06',
  'Negative values',
  'Negative amounts as a minus, accounting parentheses or a trailing sign, typed in any of those ways.',
  {
    fields: [[['locale', 'en-US']]],
    controls: [
      {
        name: 'style',
        label: 'Style',
        type: 'select',
        default: 'parentheses',
        options: ['parentheses', 'minus', 'trailing'].map((v) => ({
          value: v,
          label: v,
        })),
      },
    ],
    props: (v) => ({ negativeStyle: String(v['style']) as never }),
    readout: state,
    check: { type: '(45)', expect: 'value=-45 shown=($45.00)' },
  },
);
