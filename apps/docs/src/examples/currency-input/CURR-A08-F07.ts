import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A08-F07',
  'Brand theming kit',
  'brand derives the field colours from one value.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['value', '1234.5'],
      ],
    ],
    buttons: [
      [
        'Violet',
        ([f]) => {
          f!.brand = '#7c3aed';
          return 'violet';
        },
      ],
      [
        'Teal',
        ([f]) => {
          f!.brand = '#0f766e';
          return 'teal';
        },
      ],
    ],
    check: {
      run: async ([f]) => {
        f!.brand = '#7c3aed';
        await f!.updateComplete;
        return Object.keys(f!.activeTokens).join();
      },
      expect: 'accent',
    },
  },
);
