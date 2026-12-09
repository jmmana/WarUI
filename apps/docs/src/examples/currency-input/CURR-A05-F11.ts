import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A05-F11',
  'Digit hints and counters',
  'A caption counts the whole digits against the limit.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['max-integer-digits', '5'],
        ['value', '123'],
      ],
    ],
    setup: ([f]) => {
      const show = () => {
        f!.caption = `${String(Math.trunc(Math.abs(f!.value ?? 0))).length} of 5 digits`;
      };
      f!.addEventListener('war-change', show);
      show();
    },
    readout: ([f]) => f!.caption,
    check: { type: '1234', expect: '4 of 5 digits' },
  },
);
