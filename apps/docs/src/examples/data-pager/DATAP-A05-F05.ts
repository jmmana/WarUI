import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A05-F05',
    title: 'Data as text alternative',
    description:
      'describe() returns everything the pager shows; text-alternative makes it visible.',
    expectedBehavior: 'The text form appears and matches the visual.',
    controls: [
      { name: 'visible', label: 'Show text', type: 'checkbox', default: true },
    ],
    render(target, values) {
      const { pager } = dataPager(target, [['total', '95']]);
      pager.textAlternative = Boolean(values.visible);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['text-alternative', true],
    ]),
);
