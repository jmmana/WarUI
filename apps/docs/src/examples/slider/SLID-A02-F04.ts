import {
  check,
  choice,
  logEvents,
  readout,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A02-F04',
    title: 'Mouse wheel adjustment',
    description:
      'Optionally adjusts the slider value with the mouse wheel when focused or hovered, guarded by a modifier key to protect page scroll.',
    expectedBehavior:
      'Wheel input is off by default; when enabled, hold the chosen modifier while scrolling over the slider to adjust the value.',
    controls: [
      check('wheel', 'Enable wheel', true),
      choice('modifier', 'Modifier', 'shift', [
        'shift',
        'alt',
        'ctrl',
        'none',
      ]),
    ],
    render(target, { wheel, modifier }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Zoom'],
        ['min', '0'],
        ['max', '200'],
        ['step', '5'],
        ['value', '100'],
        ['wheel', Boolean(wheel)],
        ['wheel-modifier', String(modifier)],
        ['show-value', true],
      ]);
      const hint = readout(
        doc,
        wheel
          ? modifier === 'none'
            ? 'Hover or focus and scroll to adjust.'
            : `Hold ${String(modifier)} and scroll to adjust.`
          : 'Wheel adjustment is disabled.',
      );
      const box = stack(doc, el, hint);
      logEvents(box, el, ['war-slider-change']);
      target.append(box);
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Zoom'],
      ['min', '0'],
      ['max', '200'],
      ['step', '5'],
      ['value', '100'],
      ['wheel', true],
      ['wheel-modifier', 'shift'],
      ['show-value', true],
    ]),
);
