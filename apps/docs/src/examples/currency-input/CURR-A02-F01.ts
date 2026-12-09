import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A02-F01',
  'Live formatting while typing',
  'Thousands separators appear while you type, before leaving the field.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['live-format', true],
      ],
    ],
    readout: state,
    check: {
      run: ([f]) => {
        const i = f!.shadowRoot!.querySelector('input')!;
        i.focus();
        i.value = '1234567';
        i.dispatchEvent(new Event('input', { bubbles: true }));
        return i.value;
      },
      expect: '1,234,567',
    },
  },
);
