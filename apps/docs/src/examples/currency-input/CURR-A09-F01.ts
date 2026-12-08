import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A09-F01',
  'Right-to-left mirroring',
  'Right-to-left pages mirror the label and buttons.',
  {
    fields: [
      [
        ['locale', 'ar-EG'],
        ['currency', 'EGP'],
        ['value', '1500'],
        ['label', 'المبلغ'],
      ],
    ],
    wrapper: [['dir', 'rtl']],
    readout: ([f]) => f!.closest('[dir]')!.getAttribute('dir')!,
    check: { expect: 'rtl' },
  },
);
