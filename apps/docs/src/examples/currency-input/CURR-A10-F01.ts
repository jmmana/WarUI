import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A10-F01',
  'Plain JavaScript usage',
  'A standard custom element with properties and events.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['name', 'a'],
      ],
    ],
    readout: state,
    check: { type: '3', expect: 'value=3' },
  },
);
