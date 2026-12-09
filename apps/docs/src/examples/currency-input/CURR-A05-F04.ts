import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A05-F04',
  'Labels and helper text',
  'A label, a hint and a description explain the field.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['label', 'Monthly budget'],
        ['hint', 'Before taxes'],
      ],
    ],

    check: {
      run: ([f]) => f!.shadowRoot!.textContent!.replace(/\s+/g, ' '),
      expect: 'Before taxes',
    },
  },
);
