import type { Feature } from './datetime-feature.js';

const base = {
  defaultValue: '2024-03-15',
  viewDate: 1710460800000,
  today: 1710460800000,
};
const price = (d: Date): string | undefined =>
  d.getUTCDate() % 7 === 0 ? 'sold out' : `$${40 + (d.getUTCDate() % 5) * 10}`;
const field = { display: 'popup', showInput: true };

export const batch5Demos: Record<string, Feature> = {
  'DATE-A11-F05': {
    title: 'Configurable weekend days',
    behaviour:
      'weekendDays=[5,6] marks Friday and Saturday as the weekend; disableWeekends makes them unavailable.',
    props: {
      ...base,
      highlightWeekends: true,
      weekendDays: [5, 6],
      disableWeekends: true,
    },
  },
  'DATE-A11-F24': {
    title: 'Week information utility methods',
    behaviour:
      'getWeekInfo() returns the first day, weekend days and minimal days the picker resolved; the button logs it.',
    props: { ...base, weekStartsOn: 1, weekendDays: [6, 0] },
    setup: (h) =>
      h.button('getWeekInfo()', () =>
        h.log(JSON.stringify(h.el.getWeekInfo())),
      ),
  },
  'DATE-A10-F04': {
    title: 'Holiday highlighting with names',
    behaviour:
      'Holidays get a wavy underline and their name is read out with the day.',
    props: {
      ...base,
      holidays: [
        { date: '2024-03-20', name: 'Spring equinox' },
        { date: '2024-03-29', name: 'Good Friday' },
      ],
    },
  },
  'DATE-A10-F09': {
    title: 'Price labels under days',
    behaviour:
      'Each day shows its price under the number, formatted by cellLabelFormatter.',
    props: { ...base, cellLabelFormatter: price },
  },
  'DATE-A10-F10': {
    title: 'Availability status labels',
    behaviour:
      'Days show "sold out" or a price; sold-out days are also disabled so they cannot be picked.',
    props: {
      ...base,
      cellLabelFormatter: price,
      disabledDates: ['2024-03-14', '2024-03-21', '2024-03-28'],
    },
  },
  'DATE-A10-F11': {
    title: 'Heatmap colouring',
    behaviour:
      'Days are shaded in five steps from the lowest to the highest value in the heatmap.',
    props: {
      ...base,
      heatmap: {
        '2024-03-04': 1,
        '2024-03-05': 5,
        '2024-03-06': 10,
        '2024-03-07': 20,
        '2024-03-08': 40,
      },
    },
  },
  'DATE-A19-F08': {
    title: 'Warning state',
    behaviour:
      'status="warning" shows the message under the field and marks the host.',
    props: {
      ...base,
      status: 'warning',
      statusMessage: 'Fewer than 3 nights left.',
    },
  },
  'DATE-A19-F09': {
    title: 'Success state',
    behaviour: 'status="success" shows a confirmation under the field.',
    props: { ...base, status: 'success', statusMessage: 'Date confirmed.' },
  },
  'DATE-A19-F11': {
    title: 'Loading state',
    behaviour:
      'loading shows the loading text and the "Stop" button turns it off.',
    props: { ...base, loading: true, loadingText: 'Checking availability…' },
    setup: (h) =>
      h.button('Stop', () => {
        h.el.loading = false;
      }),
  },
  'DATE-A19-F12': {
    title: 'Prefix adornment',
    behaviour: 'fieldPrefix shows text before the input.',
    props: { ...base, ...field, fieldPrefix: 'From' },
  },
  'DATE-A19-F13': {
    title: 'Suffix adornment',
    behaviour: 'fieldSuffix shows text after the input.',
    props: { ...base, ...field, fieldSuffix: 'UTC' },
  },
  'DATE-A19-F15': {
    title: 'Clear with confirmation',
    behaviour:
      'With clearConfirm the × button asks first; "Clear" empties the value, "Keep" cancels. clear-request is logged.',
    props: { ...base, ...field, clearable: true, clearConfirm: true },
    setup: (h) =>
      h.el.addEventListener('war-clear-request', () => h.log('clear-request')),
  },
};
