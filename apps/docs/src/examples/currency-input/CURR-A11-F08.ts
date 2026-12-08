import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A11-F08',
  'Test hooks and stable selectors',
  'A state snapshot and stable part names let tests avoid internal markup.',
  {
    fields: [[['locale', 'en-US']]],
    readout: ([f]) => JSON.stringify(f!.getState()),
    check: { type: '4', expect: '"value":4' },
  },
);
