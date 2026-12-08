import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A02-F12',
  'Raw editing mode',
  'The plain number is shown while editing and the formatted amount when you leave.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['value', '1234.5'],
      ],
    ],
    readout: ([f]) => f!.shadowRoot!.querySelector('input')!.value,
    check: {
      run: async ([f]) => {
        const i = f!.shadowRoot!.querySelector('input')!;
        i.focus();
        await f!.updateComplete;
        const during = i.value;
        i.blur();
        await f!.updateComplete;
        return `editing=${during} left=${i.value}`;
      },
      expect: 'editing=1234.5 left=$1,234.50',
    },
  },
);
