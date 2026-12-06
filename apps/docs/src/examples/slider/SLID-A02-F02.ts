import {
  check,
  logEvents,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A02-F02',
    title: 'Click and tap on the track',
    description:
      'Jumps the thumb to the clicked track point with optional animation and step snapping, or disables track jumps.',
    expectedBehavior:
      'Clicking the track jumps the thumb to the nearest step when enabled, and does nothing when trackClick is false.',
    controls: [
      check('trackClick', 'Allow track click', true),
      check('animateTrackClick', 'Animate jump', true),
    ],
    render(target, { trackClick, animateTrackClick }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Playback position'],
        ['min', '0'],
        ['max', '100'],
        ['step', '5'],
        ['value', '30'],
        ['track-click', trackClick ? 'true' : 'false'],
        ['animate-track-click', animateTrackClick ? 'true' : 'false'],
        ['show-value', true],
        ['announce-change', true],
      ]);
      const box = stack(doc, el);
      logEvents(box, el, ['war-slider-change']);
      target.append(box);
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Playback position'],
      ['step', '5'],
      ['value', '30'],
      ['track-click', 'true'],
      ['animate-track-click', 'true'],
      ['show-value', true],
    ]),
);
