import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A04-F06',
  'Clear control',
  'A clear button empties the amount and keeps focus in the field.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['clearable', true],
        ['value', '5'],
      ],
    ],
    readout: state,
    check: {
      run: ([f]) => {
        f!
          .shadowRoot!.querySelector<HTMLButtonElement>('[part="clear"]')!
          .click();
      },
      expect: 'value=null',
    },
  },
);
