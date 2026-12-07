import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A02-F11',
    title: 'Page size and navigation layout',
    description: 'Summary, size selector and buttons in configurable order.',
    expectedBehavior: 'The order of the three parts follows the layout value.',
    controls: [
      choice('layout', 'Layout', 'summary nav size', [
        'summary nav size',
        'size summary nav',
        'nav size',
        'nav summary',
      ]),
    ],
    render(target, values) {
      dataPager(target, [
        ['total', '95'],
        ['layout', String(values.layout)],
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['layout', 'summary nav size'],
    ]),
);
