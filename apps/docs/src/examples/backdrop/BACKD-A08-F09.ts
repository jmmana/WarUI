import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A08-F09',
    title: 'Data adapters',
    description:
      'Legacy rows convert to the backdrop model and back.',
    expectedBehavior: 'Legacy rows convert to the backdrop model and back.',
    controls: [check('modal', 'Modal', false)],
    render(target, v) {
      backdropDemo(target, [
        ['open', true],
        ['progress', '40'],
        ...(v.modal ? ([['modal', true]] as const) : []),
      ]);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
        ['progress', '40'],
    ]),
);
