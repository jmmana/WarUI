import {
  backdropDemo,
  backdropExample,
  backdropSource,
  choice,
} from '../../lib/backdrop-example.js';

const colors = {
  black: 'oklch(0 0 0)',
  navy: 'oklch(0.25 0.08 260)',
  wine: 'oklch(0.3 0.12 20)',
};

export default backdropExample(
  {
    featureId: 'BACKD-A01-F02',
    title: 'Dim colour and opacity',
    description:
      'Set the colour and the opacity (0 to 1) of the dimming layer. Invalid values fall back to the defaults.',
    expectedBehavior:
      'Moving the opacity changes how much of the content shows through; 0 is invisible but still blocks pointer events.',
    controls: [
      {
        name: 'opacity',
        label: 'Opacity (%)',
        type: 'number',
        default: 50,
        min: 0,
        max: 100,
      },
      choice('color', 'Colour', 'black', Object.keys(colors)),
    ],
    render(target, { opacity, color }) {
      backdropDemo(target, [
        ['open', true],
        ['opacity', String(Number(opacity) / 100)],
        ['color', colors[String(color) as keyof typeof colors] ?? colors.black],
      ]);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['opacity', '0.5'],
      ['color', colors.black],
    ]),
);
