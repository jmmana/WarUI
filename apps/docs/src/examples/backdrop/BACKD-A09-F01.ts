import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A09-F01',
    title: 'Rendering cost and frame budget',
    description:
      'A render budget records timings and counts overruns.',
    expectedBehavior: 'A render budget records timings and counts overruns.',
    controls: [check('modal', 'Modal', false)],
    render(target, v) {
      backdropDemo(target, [
        ['open', true],
        ...(v.modal ? ([['modal', true]] as const) : []),
      ]);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
    ]),
);
