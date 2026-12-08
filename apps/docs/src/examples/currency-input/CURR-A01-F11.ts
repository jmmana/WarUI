import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A01-F11',
  'Currency change with conversion',
  'On a currency change the amount is kept, converted with your rates, or held until you confirm.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['value', '100'],
        ['currency-selector', true],
        ['allowed-currencies', 'USD EUR'],
      ],
    ],
    controls: [
      {
        name: 'policy',
        label: 'Policy',
        type: 'select',
        default: 'convert',
        options: ['convert', 'keep', 'ask'].map((v) => ({
          value: v,
          label: v,
        })),
      },
    ],
    props: (v) => ({
      conversionPolicy: String(v['policy']) as never,
      rates: { USD: 1, EUR: 0.9 },
    }),
    setup: ([f]) =>
      f!.addEventListener('war-currency-change', (e) => {
        if (
          f!.conversionPolicy === 'ask' &&
          !window.confirm('Change currency?')
        )
          e.preventDefault();
      }),
    readout: state,
    check: {
      run: ([f]) => {
        f!.changeCurrency('EUR');
      },
      expect: 'value=90 shown=€90.00',
    },
  },
);
