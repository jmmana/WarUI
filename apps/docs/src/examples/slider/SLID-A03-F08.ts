import {
  choice,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A03-F08',
    title: 'Icons and end labels',
    description:
      'Displays icons or text adornments at the start and end of the track with accessible text alternatives and automatic RTL mirroring.',
    expectedBehavior:
      'Switching icon pairs or direction updates the end icons and mirrors directional SVG icons in RTL.',
    controls: [
      choice('pair', 'Icon pair', 'volume', ['volume', 'brightness', 'temp']),
      choice('dir', 'Direction', 'ltr', ['ltr', 'rtl']),
    ],
    render(target, { pair, dir }) {
      const doc = target.ownerDocument;
      const key = String(pair);
      const startIcon =
        key === 'brightness'
          ? 'brightness-low'
          : key === 'temp'
            ? 'cold'
            : 'volume-low';
      const endIcon =
        key === 'brightness'
          ? 'brightness-high'
          : key === 'temp'
            ? 'hot'
            : 'volume-high';
      const el = slider(doc, '', [
        ['label', 'Level'],
        ['value', '60'],
        ['dir', String(dir)],
        ['start-icon', startIcon],
        ['end-icon', endIcon],
        ['start-icon-label', 'Low'],
        ['end-icon-label', 'High'],
        ['show-value', true],
      ]);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Level'],
      ['value', '60'],
      ['start-icon', 'volume-low'],
      ['end-icon', 'volume-high'],
      ['start-icon-label', 'Low'],
      ['end-icon-label', 'High'],
      ['show-value', true],
    ]),
);
