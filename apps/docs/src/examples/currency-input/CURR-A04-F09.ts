import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A04-F09',
  'Sign toggle',
  'A button flips the sign when negative amounts are allowed.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['sign-toggle', true],
        ['value', '30'],
      ],
    ],
    readout: state,
    check: {
      run: ([f]) => {
        f!
          .shadowRoot!.querySelector<HTMLButtonElement>('[part="sign"]')!
          .click();
      },
      expect: 'value=-30',
    },
  },
);
