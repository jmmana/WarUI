import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A07-F11',
  'Touch targets and zoom',
  'Larger touch targets for steppers and clear.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['show-spinners', true],
        ['clearable', true],
        ['size', 'lg'],
        ['value', '5'],
      ],
    ],
    readout: ([f]) => String(f!.size),
    check: { expect: 'lg' },
  },
);
