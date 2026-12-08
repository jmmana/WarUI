import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A07-F12',
  'Autofill and input hints',
  'The field asks for the decimal keyboard and turns browser autofill off.',
  {
    fields: [[['locale', 'en-US']]],
    readout: ([f]) => {
      const i = f!.shadowRoot!.querySelector('input')!;
      return ['inputmode', 'autocomplete']
        .map((n) => `${n}=${i.getAttribute(n)}`)
        .join(' ');
    },
    check: { expect: 'inputmode=decimal autocomplete=off' },
  },
);
