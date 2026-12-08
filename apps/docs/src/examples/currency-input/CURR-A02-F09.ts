import { currencyDemo, enter, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A02-F09',
  'Calculator expressions',
  'Simple sums are evaluated on leaving the field by a parser that never runs code.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['allow-expressions', true],
      ],
    ],
    readout: state,
    check: {
      type: '120+30*2',
      run: async (f) => {
        await f[0]!.featuresReady;
        await enter(f[0]!, '120+30*2');
      },
      expect: 'value=180',
    },
  },
);
