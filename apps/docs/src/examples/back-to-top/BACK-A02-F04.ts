import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A02-F04',
    title: 'Speed proportional to distance',
    description:
      'Duration grows with the distance between a minimum and a maximum.',
    expectedBehavior:
      'Short distances take the minimum time, long ones are capped at the maximum.',
    controls: [
      {
        name: 'speed',
        label: 'Speed (px/ms)',
        type: 'number',
        default: 1,
        min: 0.2,
        max: 5,
      },
    ],
    render(target, { speed }) {
      const { root } = backToTopDemo(
        target.ownerDocument,
        [
          ['threshold', '40'],
          ['adaptive-duration', true],
          ['speed-px-per-ms', String(speed)],
          ['min-duration-ms', '150'],
          ['max-duration-ms', '1500'],
        ],
        60,
      );
      target.append(root);
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['container', '#panel'],
      ['adaptive-duration', true],
      ['speed-px-per-ms', '1'],
      ['min-duration-ms', '150'],
      ['max-duration-ms', '1500'],
    ]),
);
