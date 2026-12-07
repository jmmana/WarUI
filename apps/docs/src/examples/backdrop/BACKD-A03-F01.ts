import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A03-F01',
    title: 'Spinner and progress indicator',
    description:
      'loading shows a spinner inside the layer; --war-backdrop-spinner-size and --war-backdrop-spinner-color style it.',
    expectedBehavior: 'A spinner turns above the dimmed content.',
    controls: [check('loading', 'Spinner', true)],
    render(target, v) {
      void v;
      const demo = backdropDemo(target, [
        ['open', true],
        ...(v.loading ? ([['loading', true]] as const) : []),
      ]);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['loading', true],
    ]),
);
