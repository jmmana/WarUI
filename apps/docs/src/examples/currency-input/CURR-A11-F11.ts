import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A11-F11',
  'Input fuzzing and property tests',
  'Random inputs never produce a value that is not a finite number.',
  {
    fields: [[['locale', 'en-US']]],
    buttons: [
      [
        'Fuzz 500 inputs',
        ([f]) => {
          const chars = '0123456789.,-+()$ eK';
          let seed = 7;
          let bad = 0;
          for (let n = 0; n < 500; n++) {
            let t = '';
            for (let c = 0; c < (n % 12) + 1; c++) {
              seed = (seed * 48271) % 2147483647;
              t += chars[seed % chars.length];
            }
            const v = f!.parse(t);
            if (v !== null && !Number.isFinite(v)) bad++;
          }
          return `500 inputs, ${bad} bad results`;
        },
      ],
    ],
    check: {
      run: ([f]) => {
        const v = f!.parse('((--..');
        return `${v === null || Number.isFinite(v)}`;
      },
      expect: 'true',
    },
  },
);
