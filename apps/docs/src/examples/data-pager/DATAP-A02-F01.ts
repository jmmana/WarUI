import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A02-F01',
    title: 'First, previous, next, last buttons',
    description:
      'Four buttons with the first and last disabled at the ends. Edge buttons are an option.',
    expectedBehavior:
      'At page 1 First and Previous are disabled; at the last page Next and Last are disabled.',
    controls: [
      {
        name: 'edges',
        label: 'Show first and last',
        type: 'checkbox',
        default: true,
      },
    ],
    render(target, values) {
      dataPager(target, [
        ['total', '95'],
        ...(values.edges ? ([['show-edges', true]] as const) : []),
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['show-edges', true],
    ]),
);
