import {
  backdropDemo,
  backdropExample,
  backdropSource,
  choice,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A02-F03',
    title: 'Block pointer events',
    description:
      'pointer="block" (default) stops clicks reaching the page behind; pointer="pass" lets them through.',
    expectedBehavior: 'With pass, the page button behind stays clickable.',
    controls: [choice('pointer', 'Pointer', 'block', ['block', 'pass'])],
    render(target, v) {
      const demo = backdropDemo(target, [
        ['open', true],
        ['pointer', String(v.pointer)],
      ]);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['pointer', 'block'],
    ]),
);
