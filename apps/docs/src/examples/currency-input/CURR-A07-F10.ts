import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A07-F10',
  'Reduced motion',
  'Animated value changes stop when reduced motion is requested.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['motion', 'reduce'],
      ],
    ],
    readout: ([f]) => `reduced=${f!.reducedMotion}`,
    check: { expect: 'reduced=true' },
  },
);
