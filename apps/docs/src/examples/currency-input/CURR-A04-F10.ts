import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A04-F10',
  'Companion slider',
  'An editable range bar under the field sets the amount by dragging or arrow keys.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['range-bar-editable', true],
        ['min', '0'],
        ['max', '500'],
        ['value', '100'],
      ],
    ],
    readout: state,
    check: {
      run: ([f]) => {
        f!.setValue(250);
      },
      expect: 'value=250',
    },
  },
);
