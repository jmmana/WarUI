import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A07-F02',
  'Value text for assistive technology',
  'Assistive technology hears the formatted amount with its currency, not a bare number.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['currency', 'EUR'],
        ['value', '1200'],
      ],
    ],
    readout: ([f]) => {
      const i = f!.shadowRoot!.querySelector('input')!;
      return ['aria-valuetext', 'aria-valuenow']
        .map((n) => `${n}=${i.getAttribute(n)}`)
        .join(' ');
    },
    check: { expect: /aria-valuetext=.*1,200/ },
  },
);
