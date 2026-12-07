import {
  backdropDemo,
  backdropExample,
  backdropSource,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A03-F05',
    title: 'Timeout and error state',
    description:
      'timeout switches the layer to error-message with a Retry button and fires war-timeout; Retry fires war-retry and restarts the timer.',
    expectedBehavior: 'After the timeout the layer shows the error and Retry.',
    controls: [
      {
        name: 'timeout',
        label: 'Timeout (ms)',
        type: 'number',
        default: 2000,
        min: 500,
        max: 20000,
      },
    ],
    render(target, v) {
      void v;
      const demo = backdropDemo(target, [
        ['open', true],
        ['loading', true],
        ['message', 'Loading data'],
        ['timeout', String(v.timeout)],
        ['error-message', 'Could not load the data'],
      ]);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['loading', true],
      ['timeout', '2000'],
      ['error-message', 'Could not load the data'],
    ]),
);
