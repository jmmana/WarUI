import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A02-F03',
    title: 'Ellipsis for long ranges',
    description:
      'Distant pages collapse into ellipses; clicking one jumps a block of pages.',
    expectedBehavior:
      'Boundary pages stay visible at both ends; an ellipsis click moves several pages.',
    controls: [
      {
        name: 'boundary',
        label: 'Boundary count',
        type: 'number',
        default: 1,
        min: 0,
        max: 4,
      },
    ],
    render(target, values) {
      dataPager(target, [
        ['total', '500'],
        ['page', '25'],
        ['numbered', true],
        ['boundary-count', String(values.boundary)],
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '500'],
      ['numbered', true],
      ['boundary-count', '1'],
    ]),
);
