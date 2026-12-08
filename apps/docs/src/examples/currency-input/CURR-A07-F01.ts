import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A07-F01',
  'Role and accessible name',
  'The input is a spinbutton named by its label.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['value', '5'],
      ],
    ],
    readout: ([f]) => {
      const i = f!.shadowRoot!.querySelector('input')!;
      return ['role'].map((n) => `${n}=${i.getAttribute(n)}`).join(' ');
    },
    check: { expect: 'role=spinbutton' },
  },
);
