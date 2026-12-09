import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A08-F02',
    title: 'React integration',
    description:
      'Controlled and uncontrolled modes with a state panel; the wrapper follows the component.',
    expectedBehavior: 'Controlled and uncontrolled modes with a state panel; the wrapper follows the component.',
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
