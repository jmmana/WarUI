import {
  choice,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A03-F09',
    title: 'Date and time axis',
    description:
      'Renders adaptive date or time axis ticks (hours, days, weeks, months) with an explicit time zone indicator and full spoken dates.',
    expectedBehavior:
      'Switching between time and date axes updates the tick granularity and explicit time zone badge.',
    controls: [
      choice('axis', 'Axis type', 'time', ['time', 'date']),
      choice('timeZone', 'Time zone', 'UTC', ['UTC', 'America/New_York']),
    ],
    render(target, { axis, timeZone }) {
      const doc = target.ownerDocument;
      const isDate = String(axis) === 'date';
      const el = slider(doc, '', [
        ['label', isDate ? 'Schedule date' : 'Time of day'],
        ['axis', String(axis)],
        ['min', isDate ? '2025-01-01' : '08:00'],
        ['max', isDate ? '2025-06-30' : '20:00'],
        ['value', isDate ? '2025-03-15' : '14:00'],
        ['time-zone', String(timeZone)],
        ['show-value', true],
      ]);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Time of day'],
      ['axis', 'time'],
      ['min', '08:00'],
      ['max', '20:00'],
      ['value', '14:00'],
      ['time-zone', 'UTC'],
      ['show-value', true],
    ]),
);
