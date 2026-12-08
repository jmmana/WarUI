import {
  button,
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A07-F02',
    title: 'Translatable strings',
    description:
      'Texts come from the language catalog and can be replaced per pager.',
    expectedBehavior: 'All texts change.',
    controls: [choice('lang', 'Language', 'es', ['es', 'en'])],
    render(target, values) {
      const { pager } = dataPager(target, [
        ['total', '95'],
        ['summary', true],
        ['lang', String(values.lang)],
      ]);
      button(target, 'Override size label', () =>
        pager.setMessages({ pagerRowsPerPage: 'Items per sheet' }),
      );
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['lang', 'es'],
    ]),
);
