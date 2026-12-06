import {
  choice,
  logEvents,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A02-F01',
    title: 'Pointer dragging',
    description:
      'Moves the thumb smoothly with mouse, touch, or pen using pointer capture, no text selection, and clean clamping at both ends.',
    expectedBehavior:
      'Dragging the thumb follows the pointer even outside the track and stops cleanly at the minimum and maximum.',
    controls: [
      choice('orientation', 'Orientation', 'horizontal', [
        'horizontal',
        'vertical',
      ]),
    ],
    render(target, { orientation }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Brightness'],
        ['value', '50'],
        ['orientation', String(orientation)],
        ['show-value', true],
        ['value-bubble', 'auto'],
      ]);
      const box = stack(doc, el);
      logEvents(box, el, [
        'war-slider-input-start',
        'war-slider-input',
        'war-slider-input-end',
        'war-slider-change',
      ]);
      target.append(box);
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Brightness'],
      ['value', '50'],
      ['show-value', true],
      ['value-bubble', 'auto'],
    ]),
);
