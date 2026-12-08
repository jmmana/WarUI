import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A07-F07',
  'Stepper and spin semantics',
  'Stepper buttons and the spinbutton expose the minimum, maximum and current value.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['show-spinners', true],
        ['min', '0'],
        ['max', '9'],
        ['value', '3'],
      ],
    ],
    readout: ([f]) => {
      const i = f!.shadowRoot!.querySelector('input')!;
      return ['aria-valuemin', 'aria-valuemax', 'aria-valuenow']
        .map((n) => `${n}=${i.getAttribute(n)}`)
        .join(' ');
    },
    check: { expect: 'aria-valuemin=0 aria-valuemax=9 aria-valuenow=3' },
  },
);
