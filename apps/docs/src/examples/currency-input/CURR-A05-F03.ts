import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A05-F03',
  'Number alignment',
  'Align amounts to the start or the end with equal-width digits.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['align', 'start'],
        ['label', 'Start'],
        ['value', '1111'],
      ],
      [
        ['locale', 'en-US'],
        ['align', 'end'],
        ['tabular-nums', true],
        ['label', 'End'],
        ['value', '8888'],
      ],
    ],

    check: {
      run: (fields) => fields.map((f) => f.align).join(),
      expect: 'start,end',
    },
  },
);
