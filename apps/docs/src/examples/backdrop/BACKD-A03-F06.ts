import {
  backdropDemo,
  backdropExample,
  backdropSource,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A03-F06',
    title: 'Minimum display time',
    description:
      'min-duration keeps the layer visible for at least that long so quick tasks do not flicker; the maximum is capped at 10 seconds.',
    expectedBehavior:
      'Hide right after showing: the layer stays until the minimum has passed.',
    controls: [
      {
        name: 'min-duration',
        label: 'Minimum (ms)',
        type: 'number',
        default: 1500,
        min: 0,
        max: 10000,
      },
    ],
    render(target, v) {
      void v;
      const demo = backdropDemo(target, [
        ['open', true],
        ['loading', true],
        ['min-duration', String(v['min-duration'])],
      ]);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['loading', true],
      ['min-duration', '1500'],
    ]),
);
