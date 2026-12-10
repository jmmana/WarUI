import type { Feature } from './datetime-feature.js';

const now = () => Date.UTC(2024, 2, 15, 9, 7, 42);
const timeOnly = (extra: Record<string, unknown> = {}) => ({
  mode: 'time',
  isoFormat: 'local',
  hourCycle: 'h23',
  now,
  ...extra,
});

export const batch2Demos: Record<string, Feature> = {
  'DATE-A07-F05': {
    title: 'Milliseconds column',
    behaviour:
      'With showMilliseconds and millisecondStep=50 a fourth column lists 000 to 950 and the input shows HH:mm:ss.SSS.',
    props: timeOnly({
      showSeconds: true,
      showMilliseconds: true,
      millisecondStep: 50,
      format: 'HH:mm:ss.SSS',
      defaultValue: '2024-03-15T10:04:05.250',
    }),
  },
  'DATE-A07-F09': {
    title: 'Input-based time entry with segment editing',
    behaviour:
      'Type a time and blur or press Enter to parse it; with segments, Up and Down change the focused segment.',
    props: timeOnly({
      hourCycle: 'h12',
      format: 'hh:mm a',
            lenient: true,
      allowTyping: true,
      defaultValue: '2024-03-15T14:30',
    }),
  },
  'DATE-A07-F16': {
    title: "'Now' action",
    behaviour:
      'Now sets the frozen clock time (09:07:42), rounded to the 5-minute step with the chosen rounding.',
    props: timeOnly({
      showNowButton: true,
      nowRounding: 'step',
      stepRounding: 'nearest',
      nowLabel: 'Now',
      minuteStep: 5,
      defaultValue: undefined,
    }),
  },
  'DATE-A07-F22': {
    title: 'Keyboard navigation across time columns',
    behaviour:
      'The shortcut legend lists the keys; arrows change the value and move between columns.',
    props: timeOnly({
      shortcutHelp: true,
      minuteStep: 5,
      defaultValue: '2024-03-15T10:00',
    }),
  },
  'DATE-A04-F15': {
    title: 'Full keyboard navigation across views',
    behaviour:
      'Focus the grid: arrows move by day or week, PageUp/PageDown by month. The legend lists the bindings.',
    props: { shortcutHelp: true },
  },
  'DATE-A06-F23': {
    title: 'Drag to adjust range endpoints',
    behaviour:
      'Press a day and drag across the grid: the pending range grows; releasing commits it.',
    props: {
      selection: 'range',
      dragSelect: true,
      defaultValue: undefined,
      viewDate: 1710460800000,
      today: 1710460800000,
    },
  },
};
