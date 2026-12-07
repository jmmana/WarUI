import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A08-F12',
    title: 'Testing utilities per framework',
    description:
      'warTestUtils sets data, interacts and reads state.',
    expectedBehavior: 'warTestUtils sets data, interacts and reads state.',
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
