import type { WarSlider } from '@warlockcode/warui';
import {
  choice,
  readout,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A09-F04',
    title: 'Dates, times and calendars',
    description:
      'Formats date and time sliders with absolute or relative forms across Gregorian and non-Gregorian calendars and explicit time zones.',
    expectedBehavior:
      'Changing calendar or time zone updates the formatted dates and time zone badge.',
    controls: [
      choice('calendar', 'Calendar', 'islamic-umalqura', [
        'gregory',
        'islamic-umalqura',
        'japanese',
        'hebrew',
      ]),
      choice('timeZone', 'Time zone', 'Asia/Riyadh', [
        'UTC',
        'Asia/Riyadh',
        'America/New_York',
        'Asia/Tokyo',
      ]),
    ],
    render(target, { calendar, timeZone }) {
      const doc = target.ownerDocument;
      const minMs = Date.UTC(2025, 0, 1);
      const maxMs = Date.UTC(2025, 11, 31);
      const valMs = Date.UTC(2025, 5, 15);
      const loc =
        calendar === 'islamic-umalqura'
          ? 'ar-SA'
          : calendar === 'japanese'
            ? 'ja-JP'
            : calendar === 'hebrew'
              ? 'he-IL'
              : 'en-US';

      const el = slider(doc, '', [
        ['label', 'Target date'],
        ['type', 'date'],
        ['axis', 'date'],
        ['min', String(minMs)],
        ['max', String(maxMs)],
        ['value', String(valMs)],
        ['locale', loc],
        ['calendar', String(calendar)],
        ['time-zone', String(timeZone)],
        ['show-value', true],
        ['end-labels', true],
      ]) as WarSlider;

      const out = readout(doc);
      const refresh = () => {
        out.textContent = `Formatted: ${el.getFormattedValue()} (${el.getLocaleInfo().calendar})`;
      };
      el.addEventListener('war-slider-input', refresh);
      void el.updateComplete.then(refresh);

      target.append(stack(doc, el, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Target date'],
      ['type', 'date'],
      ['axis', 'date'],
      ['locale', 'ar-SA'],
      ['calendar', 'islamic-umalqura'],
      ['time-zone', 'Asia/Riyadh'],
      ['show-value', true],
    ]),
);
