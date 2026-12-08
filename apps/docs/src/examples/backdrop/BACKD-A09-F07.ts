import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A09-F07',
    title: 'Error boundaries and recovery',
    description:
      'The last good value is kept and retry is offered.',
    expectedBehavior: 'The last good value is kept and retry is offered.',
    controls: [check('modal', 'Modal', false)],
    render(target, v) {
      backdropDemo(target, [
        ['open', true],
        ['failed', true],
        ...(v.modal ? ([['modal', true]] as const) : []),
      ]);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
        ['failed', true],
    ]),
);
