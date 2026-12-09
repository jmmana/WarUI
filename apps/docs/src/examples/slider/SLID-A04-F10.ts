import {
  choice,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A04-F10',
    title: 'Slider with image or colour track',
    description:
      'Displays a hue spectrum, opacity gradient over a transparency checkerboard, or custom track image while keeping values numeric and accessible.',
    expectedBehavior:
      'Switching the track type changes the rail background between hue spectrum, opacity checkerboard, and checkerboard-only.',
    controls: [
      choice('trackImage', 'Track type', 'hue', [
        'hue',
        'opacity',
        'checkerboard',
      ]),
    ],
    render(target, { trackImage }) {
      const doc = target.ownerDocument;
      const isHue = trackImage === 'hue';
      const el = slider(doc, '', [
        ['label', isHue ? 'Hue' : 'Opacity'],
        ['min', '0'],
        ['max', isHue ? '360' : '100'],
        ['value', isHue ? '180' : '65'],
        ['unit', isHue ? '°' : '%'],
        ['track-image', String(trackImage)],
        ['fill', 'none'],
        ['show-value', true],
      ]);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Hue'],
      ['min', '0'],
      ['max', '360'],
      ['value', '180'],
      ['track-image', 'hue'],
      ['fill', 'none'],
      ['show-value', true],
    ]),
);
