import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A07-F09',
    title: 'Currency and unit localisation',
    description:
      'The total can be shown as a currency or unit with correct symbol placement.',
    expectedBehavior: 'Values show the right symbols and placement.',
    controls: [
      choice('currency', 'Currency', 'EUR', ['EUR', 'USD', 'JPY']),
      choice('locale', 'Locale', 'de-DE', ['de-DE', 'en-US']),
    ],
    render(target, values) {
      dataPager(target, [
        ['total', '9500'],
        ['total-label', 'total'],
        ['currency', String(values.currency)],
        ['locale', String(values.locale)],
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '9500'],
      ['currency', 'EUR'],
    ]),
);
