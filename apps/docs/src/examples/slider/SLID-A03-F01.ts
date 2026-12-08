import {
  choice,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A03-F01',
    title: 'Tick marks and labels',
    description:
      'Displays major and minor ticks along the track with custom formatting, above or below placement, and automatic label thinning on narrow tracks.',
    expectedBehavior:
      'Changing the tick interval or placement updates the ticks and labels immediately.',
    controls: [
      choice('ticks', 'Tick interval', '10', ['10', '20', '25']),
      choice('tickPosition', 'Position', 'below', ['below', 'above']),
    ],
    render(target, { ticks, tickPosition }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Volume'],
        ['min', '0'],
        ['max', '100'],
        ['value', '50'],
        ['ticks', String(ticks)],
        ['minor-ticks', '1'],
        ['tick-position', String(tickPosition)],
        ['show-value', true],
      ]);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Volume'],
      ['min', '0'],
      ['max', '100'],
      ['value', '50'],
      ['ticks', '10'],
      ['minor-ticks', '1'],
      ['tick-position', 'below'],
      ['show-value', true],
    ]),
);
