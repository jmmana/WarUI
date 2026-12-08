import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A09-F05',
    title: 'Many instances on one page',
    description:
      'Hundreds of instances share one resize observer.',
    expectedBehavior: 'Hundreds of instances share one resize observer.',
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
