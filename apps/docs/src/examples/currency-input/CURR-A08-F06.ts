import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A08-F06',
  'State attributes for styling',
  'State is reflected on the element for styling.',
  {
    fields: [[['locale', 'en-US']]],
    readout: ([f]) =>
      `dirty=${f!.hasAttribute('dirty')} touched=${f!.hasAttribute('touched')}`,
    check: { type: '5', expect: 'dirty=true' },
  },
);
