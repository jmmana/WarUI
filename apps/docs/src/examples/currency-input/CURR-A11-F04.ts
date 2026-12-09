import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A11-F04',
  'Memory and cleanup',
  'destroy() releases timers and listeners when a field is thrown away.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['value', '1234.5'],
      ],
    ],
    buttons: [
      [
        'Destroy',
        ([f]) => {
          f!.destroy();
          return `destroyed=${f!.isDestroyed}`;
        },
      ],
    ],
    check: {
      run: ([f]) => {
        f!.destroy();
        return `destroyed=${f!.isDestroyed}`;
      },
      expect: 'destroyed=true',
    },
  },
);
