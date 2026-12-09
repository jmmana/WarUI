import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A08-F10',
    title: 'Portals and micro-frontends',
    description:
      'Register under a prefixed tag and mount into a chosen container.',
    expectedBehavior: 'Register under a prefixed tag and mount into a chosen container.',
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
