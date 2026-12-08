import {
  check,
  logEvents,
  readout,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A02-F12',
    title: 'Hold to fill and long press',
    description:
      'Fills the slider smoothly while pressed or holding Space/Enter, canceling on early release and firing a completion event at 100%.',
    expectedBehavior:
      'Press and hold the track (or Space/Enter when focused) until full to confirm; releasing early cancels and resets.',
    controls: [
      {
        name: 'holdDuration',
        label: 'Hold duration (ms)',
        type: 'number',
        default: 1500,
      },
      check('holdResetOnRelease', 'Reset on early release', true),
    ],
    render(target, { holdDuration, holdResetOnRelease }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Hold to confirm'],
        ['min', '0'],
        ['max', '100'],
        ['value', '0'],
        ['hold-to-fill', true],
        ['hold-duration', String(holdDuration)],
        ['hold-reset-on-release', holdResetOnRelease ? 'true' : 'false'],
        ['show-value', true],
      ]);
      const hint = readout(
        doc,
        'Press and hold the bar (or focus and hold Space/Enter).',
      );
      const box = stack(doc, el, hint);
      logEvents(box, el, [
        'war-slider-hold-complete',
        'war-slider-hold-cancel',
      ]);
      target.append(box);
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Hold to confirm'],
      ['hold-to-fill', true],
      ['hold-duration', '1500'],
      ['show-value', true],
    ]),
);
