import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A09-F08',
  'Language-specific input handling',
  'Local digits typed in an Arabic locale are read as numbers.',
  {
    fields: [
      [
        ['locale', 'ar-EG'],
        ['currency', 'EGP'],
      ],
    ],
    readout: state,
    check: { type: '١٢٥', expect: 'value=125' },
  },
);
