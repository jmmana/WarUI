import { inForm, type Feature } from './datetime-feature.js';

const range = (extra: Record<string, unknown> = {}) => ({
  selection: 'range',
  defaultValue: undefined,
  viewDate: 1710460800000,
  ...extra,
});
const picked = {
  defaultRangeValue: { start: '2024-03-11', end: '2024-03-14' },
};

export const rangeDemos: Record<string, Feature> = {
  'DATE-A06-F01': {
    title: 'Basic date range selection',
    behaviour:
      'Click a first day and then a second one; the value is { start, end }.',
    props: range(),
  },
  'DATE-A06-F02': {
    title: 'Combined single input with range separator',
    behaviour: 'One input shows both ends joined by a dash.',
    props: range(picked),
  },
  'DATE-A06-F04': {
    title: 'Hover preview of pending range',
    behaviour:
      'After the first click, hovering a day shades everything between them.',
    props: range(),
  },
  'DATE-A06-F05': {
    title: 'Range start, middle and end styling',
    behaviour:
      'Cells carry data-range="start", "middle" or "end" with rounded outer edges.',
    props: range(picked),
  },
  'DATE-A06-F06': {
    title: 'Custom separator and endpoint labelling',
    behaviour:
      'The input uses "to"; screen readers hear Check-in and Check-out on the ends.',
    props: range({
      ...picked,
      rangeSeparator: ' to ',
      startLabel: 'Check-in',
      endLabel: 'Check-out',
    }),
  },
  'DATE-A06-F07': {
    title: 'Auto-swap of reversed endpoints',
    behaviour: 'Click the 20th and then the 10th: the range runs 10 to 20.',
    props: range(),
  },
  'DATE-A06-F08': {
    title: 'Minimum range length',
    behaviour:
      'A range shorter than 3 days is refused and the start is kept for another try.',
    props: range({ minRangeLength: 3 }),
  },
  'DATE-A06-F09': {
    title: 'Maximum range length',
    behaviour: 'A range longer than 7 days is refused with a message.',
    props: range({ maxRangeLength: 7 }),
  },
  'DATE-A06-F10': {
    title: 'Rule for spanning disabled dates',
    behaviour:
      'A range cannot cross the blocked 13th until you allow it with the button.',
    props: range({ disabledDates: ['2024-03-13'] }),
    setup: (h) => {
      h.button('Allow blocked days inside', () => {
        h.el.allowDisabledInRange = true;
      });
    },
    script: 'picker.allowDisabledInRange = true;',
  },
  'DATE-A06-F11': {
    title: 'Length unit: days or nights',
    behaviour:
      'With nights, two nights need three calendar days; a one-night stay is refused.',
    props: range({ rangeUnit: 'nights', minRangeLength: 2 }),
  },
  'DATE-A06-F13': {
    title: 'Typed range entry and parsing',
    behaviour:
      'Type "2024-03-20 – 2024-03-11" and press Enter: the ends are put in order.',
    props: range(),
  },
  'DATE-A06-F14': {
    title: 'Single-day ranges',
    behaviour: 'Click the same day twice to get a range of one day.',
    props: range(),
  },
  'DATE-A06-F15': {
    title: 'Open-ended ranges',
    behaviour:
      'A start without an end is a valid value and submits as "start/".',
    props: range({ allowOpenRange: true }),
    setup: (h) => void inForm(h),
  },
  'DATE-A06-F17': {
    title: 'Keyboard range selection',
    behaviour:
      'Press Enter on a day, move with the arrows (the preview follows) and press Enter again.',
    props: range(),
  },
  'DATE-A06-F18': {
    title: 'Range validation feedback and events',
    behaviour:
      'A refused pick fires war-range-invalid with the reason and shows the error.',
    props: range({ maxRangeLength: 3 }),
  },
  'DATE-A06-F24': {
    title: 'Touch range selection without hover',
    behaviour:
      'Two taps make a range; nothing depends on hovering, and Clear starts over.',
    props: range({ showClearButton: true }),
  },
  'DATE-A06-F26': {
    title: 'Range form integration and serialization',
    behaviour:
      'Submit sends start/end in ISO form; Reset restores the initial range.',
    props: range(picked),
    setup: (h) => void inForm(h),
  },
};
