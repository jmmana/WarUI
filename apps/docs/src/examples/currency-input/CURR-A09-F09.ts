import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A09-F09',
  'Date-independent currency history',
  'With as-of the rules of a replaced currency follow the year: decimals, symbol and description change, and unknown years use the nearest period.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['currency', 'TRY'],
        ['as-of', '1995'],
        ['value', '1500'],
      ],
    ],
    controls: [
      {
        type: 'number',
        name: 'year',
        label: 'Year',
        default: 1995,
        min: 1900,
        max: 2030,
      },
    ] as never,
    props: (values) => ({ asOf: Number(values.year ?? 1995) }),
    buttons: [
      ['Year 2012', ([f]) => void (f!.asOf = 2012)],
      ['Year 1995', ([f]) => void (f!.asOf = 1995)],
    ],
    readout: ([f]) => `${state([f!])}\n${f!.asOfText()}`,
    check: {
      run: ([f]) => {
        f!.asOf = 2012;
        return state([f!]);
      },
      expect: /₺/,
    },
  },
);
