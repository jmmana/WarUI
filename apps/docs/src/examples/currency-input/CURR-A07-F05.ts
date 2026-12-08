import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A07-F05',
  'Error and help linkage',
  'Help and error text are linked to the input.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['hint', 'Whole dollars'],
        ['required', true],
      ],
    ],
    readout: ([f]) => {
      const i = f!.shadowRoot!.querySelector('input')!;
      return ['aria-describedby', 'aria-invalid']
        .map((n) => `${n}=${i.getAttribute(n)}`)
        .join(' ');
    },
    check: { expect: 'aria-describedby=description' },
  },
);
