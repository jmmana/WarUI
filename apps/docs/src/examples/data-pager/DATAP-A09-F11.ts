import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A09-F11',
    title: 'Deterministic output and fake time',
    description:
      'A clock property and fixed locale give the same output every run.',
    expectedBehavior: 'The same input gives the same output.',
    controls: [
      {
        name: 'hours',
        label: 'Hours after 1970',
        type: 'number',
        default: 12,
        min: 0,
        max: 1000,
      },
    ],
    render(target, values) {
      const hours = Number(values.hours);
      dataPager(
        target,
        [
          ['total', '95'],
          ['updated-at', 'now'],
          ['time-zone', 'UTC'],
          ['locale', 'en-US'],
        ],
        {
          clock: () => hours * 3600000,
        },
      );
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['updated-at', 'now'],
    ]),
);
