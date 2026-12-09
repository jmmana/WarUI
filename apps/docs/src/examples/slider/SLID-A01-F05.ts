import {
  choice,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A01-F05',
    title: 'Value types: numbers, dates, durations',
    description:
      'Supports number, date, time, and duration models with locale-aware formatting and unit steps.',
    expectedBehavior:
      'Switching the type changes the bounds, step unit, and locale-formatted readout.',
    controls: [
      choice('type', 'Type', 'time', ['number', 'date', 'time', 'duration']),
    ],
    render(target, { type }) {
      const doc = target.ownerDocument;
      const attrs: [string, string | true][] = [
        ['label', `Select ${String(type)}`],
        ['type', String(type)],
        ['show-value', true],
      ];
      if (type === 'date') {
        attrs.push(
          ['min', '2025-01-01'],
          ['max', '2025-12-31'],
          ['value', '2025-06-15'],
        );
      } else if (type === 'time') {
        attrs.push(
          ['min', '08:00'],
          ['max', '18:00'],
          ['step', '900'],
          ['value', '12:30'],
        );
      } else if (type === 'duration') {
        attrs.push(
          ['min', '0'],
          ['max', '7200'],
          ['step', '300'],
          ['value', '2700'],
        );
      } else {
        attrs.push(['min', '0'], ['max', '100'], ['value', '50']);
      }
      target.append(stack(doc, slider(doc, '', attrs)));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Select time'],
      ['type', 'time'],
      ['min', '08:00'],
      ['max', '18:00'],
      ['step', '900'],
      ['value', '12:30'],
      ['show-value', true],
    ]),
);
