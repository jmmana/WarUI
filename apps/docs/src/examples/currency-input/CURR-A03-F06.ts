import { currencyDemo, state, enter } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A03-F06',
  'Required and empty states',
  'A required field treats empty and zero differently.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['required', true],
      ],
    ],
    readout: state,
    check: {
      run: async ([f]) => {
        const a = f!.validationText;
        await enter(f!, '0');
        return `empty=${a} zero=${f!.validationText}`;
      },
      expect: 'empty=A value is required. zero=',
    },
  },
);
