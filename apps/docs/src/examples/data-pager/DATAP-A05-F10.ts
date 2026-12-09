import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A05-F10',
    title: 'Reduced motion',
    description:
      'The spinner follows the system preference or the motion attribute.',
    expectedBehavior: 'Animations stop and the loading state stays clear.',
    controls: [
      choice('motion', 'Motion', 'reduce', ['reduce', 'auto', 'full']),
    ],
    render(target, values) {
      dataPager(target, [
        ['total', '95'],
        ['loading', true],
        ['motion', String(values.motion)],
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['loading', true],
      ['motion', 'reduce'],
    ]),
);
