import {
  backdropDemo,
  backdropExample,
  backdropSource,
  choice,
} from '../../lib/backdrop-example.js';

const fills: Record<string, string> = {
  gradient:
    'linear-gradient(135deg, oklch(0.35 0.12 260), oklch(0.3 0.14 330))',
  radial:
    'radial-gradient(circle at 30% 30%, oklch(0.5 0.12 200), oklch(0.2 0.05 260))',
  image:
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'missing image': '/does-not-exist.png',
  'invalid (ignored)': 'javascript:alert(1)',
};

export default backdropExample(
  {
    featureId: 'BACKD-A01-F04',
    title: 'Gradient and image backdrops',
    description:
      'Fill the layer with a gradient or an image URL. Images load lazily on the first show; a missing image keeps the dim colour and fires war-background-error.',
    expectedBehavior:
      'Gradients and images replace the plain colour; the missing image and the invalid value leave the normal dim colour.',
    controls: [choice('fill', 'Fill', 'gradient', Object.keys(fills))],
    render(target, { fill }) {
      backdropDemo(target, [
        ['open', true],
        ['opacity', '0.85'],
        ['background', fills[String(fill)] ?? fills.gradient!],
      ]);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['opacity', '0.85'],
      ['background', fills.gradient!],
    ]),
);
