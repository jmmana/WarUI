import {
  backdropDemo,
  backdropExample,
  backdropSource,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A01-F03',
    title: 'Blur and frosted glass',
    description:
      'Blur the content behind the layer. Browsers without backdrop-filter, reduced transparency and forced colours get a more opaque fill so text stays readable.',
    expectedBehavior:
      'The text behind softens as the blur grows (up to 40 px); the layer stays readable when blur is unsupported.',
    controls: [
      {
        name: 'blur',
        label: 'Blur (px)',
        type: 'number',
        default: 8,
        min: 0,
        max: 40,
      },
    ],
    render(target, { blur }) {
      backdropDemo(
        target,
        [
          ['open', true],
          ['blur', String(blur)],
          ['opacity', '0.3'],
        ],
        'Sharp text behind a frosted backdrop. The quick brown fox jumps over the lazy dog.',
      );
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['blur', '8'],
      ['opacity', '0.3'],
    ]),
);
