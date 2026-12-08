import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A07-F03',
    title: 'Locale number formatting',
    description: 'Totals and ranges use the locale number format.',
    expectedBehavior: 'Numbers change format everywhere.',
    controls: [
      choice('locale', 'Locale', 'de-DE', ['de-DE', 'en-US', 'es-CO']),
    ],
    render(target, values) {
      dataPager(target, [
        ['total', '1234567'],
        ['summary', true],
        ['total-label', 'rows'],
        ['locale', String(values.locale)],
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '1234567'],
      ['locale', 'de-DE'],
    ]),
);
