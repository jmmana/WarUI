import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A11-F06',
  'Error boundaries and recovery',
  'A formatter or validator that throws does not break the field.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['value', '1234.5'],
      ],
    ],
    buttons: [
      [
        'Use a broken validator',
        ([f]) => {
          f!.validators = [
            () => {
              throw new Error('boom');
            },
          ];
          f!.setValue(2);
          return state([f!]);
        },
      ],
    ],
    check: {
      run: async ([f]) => {
        f!.validators = [
          () => {
            throw new Error('boom');
          },
        ];
        await f!.updateComplete;
        f!.setValue(2);
        return state([f!]);
      },
      expect: 'value=2',
    },
  },
);
