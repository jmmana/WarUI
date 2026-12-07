import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A04-F03',
    title: 'Multiple pagers on one page',
    description: 'Top and bottom pagers share state.',
    expectedBehavior: 'Changing the page in one pager moves the other.',
    controls: [
      { name: 'group', label: 'Share state', type: 'checkbox', default: true },
    ],
    render(target, values) {
      for (const label of ['Top', 'Bottom']) {
        dataPager(target, [
          ['total', '95'],
          ['label', label],
          ...(values.group ? ([['group', 'demo']] as const) : []),
        ]);
      }
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['group', 'results'],
    ]),
);
