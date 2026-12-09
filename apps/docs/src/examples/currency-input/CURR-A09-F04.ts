import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A09-F04',
  'Translatable strings',
  'Built-in messages can be replaced with your own wording.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['required', true],
        ['no-zero', true],
      ],
    ],
    readout: state,
    props: () => ({ messages: { zero: 'El importe no puede ser cero.' } }),
    check: { type: '0', expect: 'El importe no puede ser cero.' },
  },
);
