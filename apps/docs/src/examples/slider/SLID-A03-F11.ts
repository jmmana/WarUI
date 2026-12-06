import {
  check,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A03-F11',
    title: 'Min and max end values',
    description:
      'Displays formatted minimum and maximum scale limits below the track with optional custom templates kept clear of the thumb.',
    expectedBehavior:
      'Toggling end labels shows or hides the formatted min and max labels below the track.',
    controls: [check('endLabels', 'Show end labels', true)],
    render(target, { endLabels }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Thermostat'],
        ['min', '16'],
        ['max', '30'],
        ['value', '21'],
        ['unit', '°C'],
        ['end-labels', Boolean(endLabels)],
        ['min-label', 'Cool ({value})'],
        ['max-label', 'Warm ({value})'],
        ['show-value', true],
      ]);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Thermostat'],
      ['min', '16'],
      ['max', '30'],
      ['value', '21'],
      ['unit', '°C'],
      ['end-labels', true],
      ['min-label', 'Cool ({value})'],
      ['max-label', 'Warm ({value})'],
      ['show-value', true],
    ]),
);
