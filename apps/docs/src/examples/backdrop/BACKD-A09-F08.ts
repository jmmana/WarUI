import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A09-F08',
    title: 'Empty, loading and invalid data states',
    description:
      'Each data state says what to do next.',
    expectedBehavior: 'Each data state says what to do next.',
    controls: [check('modal', 'Modal', false)],
    render(target, v) {
      backdropDemo(target, [
        ['open', true],
        ['loading', true],
        ...(v.modal ? ([['modal', true]] as const) : []),
      ]);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
        ['loading', true],
    ]),
);
