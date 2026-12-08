import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A08-F01',
  'Design tokens',
  'Named tokens restyle the field.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['value', '5'],
      ],
    ],
    props: () => ({ tokens: { radius: '14px' } }),
    readout: ([f]) => f!.exportTokens(),
    check: { expect: /--war-/ },
  },
);
