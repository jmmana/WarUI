import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A02-F10',
  'Selection and overwrite behaviour',
  'The whole amount is selected on focus so typing replaces it.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['select-on-focus', true],
        ['value', '25'],
      ],
    ],
    readout: ([f]) => {
      const i = f!.shadowRoot!.querySelector('input')!;
      return `selected=${i.value.slice(i.selectionStart ?? 0, i.selectionEnd ?? 0)}`;
    },
    check: {
      run: async ([f]) => {
        f!.focus();
        await new Promise((r) => setTimeout(r, 10));
        const i = f!.shadowRoot!.querySelector('input')!;
        return `selected=${i.value.slice(i.selectionStart ?? 0, i.selectionEnd ?? 0)}`;
      },
      expect: 'selected=25',
    },
  },
);
