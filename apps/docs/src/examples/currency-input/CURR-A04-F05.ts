import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A04-F05',
  'Quick amount presets',
  'Quick amount buttons set the amount or add to it.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['amount-presets', '10 20 50'],
        ['value', '5'],
      ],
    ],
    controls: [
      {
        name: 'mode',
        label: 'Mode',
        type: 'select',
        default: 'add',
        options: ['add', 'set'].map((v) => ({ value: v, label: v })),
      },
    ],
    props: (v) => ({ presetMode: String(v['mode']) as never }),
    readout: state,
    check: {
      run: ([f]) => {
        f!
          .shadowRoot!.querySelectorAll<HTMLButtonElement>(
            '[part="presets"] button',
          )[1]!
          .click();
      },
      expect: 'value=25',
    },
  },
);
