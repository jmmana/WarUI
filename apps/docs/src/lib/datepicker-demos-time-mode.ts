import type { WarDatePicker } from '@warlockcode/warui';
import type { DatePickerDemo } from './date-pickers-example.js';

type TimeModeDemo = Omit<DatePickerDemo, 'featureId' | 'tag'>;

/** The time modes of war-date-picker. */
export const timeModeDemos: Record<string, TimeModeDemo> = {
  'DATE-A07-F01': {
    title: 'Standalone time picker (24-hour)',
    description:
      'Only hours and minutes are offered; the popup has no calendar.',
    expectedBehavior: 'Choose 14 and then 30: the input shows 14:30.',
    attributes: { label: 'Reminder', mode: 'time', 'hour-cycle': 'h23' },
  },
  'DATE-A07-F02': {
    title: 'Combined date and time',
    description:
      'One popup with a calendar and time columns for a single value.',
    expectedBehavior:
      'Picking a day keeps the time and picking a time keeps the day.',
    attributes: {
      label: 'Meeting',
      mode: 'datetime',
      'hour-cycle': 'h23',
      value: '2024-03-12T09:00',
    },
  },
  'DATE-A07-F03': {
    title: '12-hour clock with AM/PM',
    description:
      'Hours 12, 1 to 11 with an AM and PM column; the value stays on 24 hours.',
    expectedBehavior: '7:45 PM is stored as 19:45.',
    attributes: {
      label: 'Dinner',
      mode: 'time',
      'hour-cycle': 'h12',
      value: '19:45',
      lang: 'en-US',
    },
  },
  'DATE-A07-F06': {
    title: 'Step intervals',
    description: 'Minutes advance in steps of 15.',
    expectedBehavior: 'The minute column holds 00, 15, 30 and 45.',
    attributes: {
      label: 'Appointment',
      mode: 'time',
      'hour-cycle': 'h23',
      'minute-step': '15',
      value: '09:00',
    },
  },
  'DATE-A07-F09': {
    title: 'Typed time and segment keys',
    description:
      'Loose text such as 930p is read; the button splits the field into parts.',
    expectedBehavior: '930p becomes 9:30 PM; 25:00 is flagged and kept.',
    attributes: {
      label: 'Start',
      mode: 'time',
      'hour-cycle': 'h12',
      'minute-step': '5',
      lang: 'en-US',
    },
    actions: {
      'Toggle segments': (picker) => {
        const field = picker as WarDatePicker;
        field.segmentEditing = !field.segmentEditing;
      },
    },
  },
  'DATE-A07-F13': {
    title: 'Daily time window',
    description: 'Only 08:00 to 18:00 can be chosen.',
    expectedBehavior:
      'Hours outside are disabled; a typed 19:00 is marked invalid.',
    attributes: {
      label: 'Call back',
      mode: 'time',
      'hour-cycle': 'h23',
      'min-time': '08:00',
      'max-time': '18:00',
      'minute-step': '15',
    },
  },
  'DATE-A07-F15': {
    title: 'Disabled time slots',
    description: 'The lunch break and a booked slot cannot be chosen.',
    expectedBehavior: '12:00 to 13:00 is disabled, with its reason.',
    attributes: {
      label: 'Booking',
      mode: 'datetime',
      'hour-cycle': 'h23',
      'minute-step': '30',
      value: '2024-03-15T10:00',
      'disabled-reason': 'Taken',
    },
    properties: {
      code: "picker.disabledTimes = [{ from: '12:00', to: '13:00' }];\n  picker.isTimeDisabled = (value) => value.endsWith('T15:00');",
      values: () => ({
        disabledTimes: [{ from: '12:00', to: '13:00' }],
        isTimeDisabled: (value: string) => value.endsWith('T15:00'),
      }),
    },
  },
  'DATE-A07-F16': {
    title: 'Now button',
    description: 'Sets the current date and time, rounded to the step.',
    expectedBehavior: 'Now is disabled when the current time cannot be chosen.',
    attributes: {
      label: 'Given at',
      mode: 'datetime',
      'hour-cycle': 'h23',
      'minute-step': '5',
      'show-now-button': true,
    },
  },
  'DATE-A07-F17': {
    title: 'Time kept in range on a new day',
    description: 'Saturday closes at 14:00, so a later time is moved to 14:00.',
    expectedBehavior: 'Picking 16 March changes 16:00 to 14:00 and says so.',
    attributes: {
      label: 'Visit',
      mode: 'datetime',
      'hour-cycle': 'h23',
      value: '2024-03-15T16:00',
      'time-retention': 'clamp',
    },
    properties: {
      code: "picker.isTimeDisabled = (value) => value.startsWith('2024-03-16') && value.slice(11) > '14:00';",
      values: () => ({
        isTimeDisabled: (value: string) =>
          value.startsWith('2024-03-16') && value.slice(11) > '14:00',
      }),
    },
  },
  'DATE-A07-F22': {
    title: 'Keyboard in the time columns',
    description:
      'Arrows choose and change column, digits jump, Tab goes to the buttons.',
    expectedBehavior: 'The whole time can be set without a pointer.',
    attributes: {
      label: 'Alarm',
      mode: 'time',
      'hour-cycle': 'h23',
      'minute-step': '5',
      value: '10:00',
    },
  },
  'DATE-A07-F04': {
    title: 'Seconds column',
    description: 'A third column picks seconds.',
    expectedBehavior: 'The input shows 03:12:47 and the column lists 00 to 59.',
    attributes: {
      label: 'Incident',
      mode: 'time',
      'hour-cycle': 'h23',
      'show-seconds': true,
      value: '03:12:47',
    },
  },
  'DATE-A07-F07': {
    title: 'Off-step values',
    description: 'A value between the steps is rounded to the nearest one.',
    expectedBehavior: '09:07 becomes 09:00 and the change is announced.',
    attributes: {
      label: 'Slot',
      mode: 'time',
      'hour-cycle': 'h23',
      'minute-step': '15',
      'step-strict': 'round',
      value: '09:07',
    },
    actions: {
      'Set 09:08': (picker) => ((picker as WarDatePicker).value = '09:08'),
    },
  },
  'DATE-A07-F08': {
    title: 'Time display format',
    description: 'The locale decides the clock; time-format overrides it.',
    expectedBehavior: 'German shows 18:05; with the format it shows 18h05.',
    attributes: { label: 'Time', mode: 'time', lang: 'de-DE', value: '18:05' },
    actions: {
      'en-US': (picker) => (picker.lang = 'en-US'),
      'ar-EG, native digits': (picker) => (picker.lang = 'ar-EG'),
      "Format HH'h'mm": (picker) =>
        ((picker as WarDatePicker).timeFormat = "HH'h'mm"),
    },
  },
  'DATE-A07-F14': {
    title: 'Date-aware minimum and maximum',
    description: 'Bounds with a time limit only their own day.',
    expectedBehavior:
      'On 15 March nothing before 10:30; on 16 March every time is free. Now reads the clock of Tokyo.',
    attributes: {
      label: 'Delivery',
      mode: 'datetime',
      'hour-cycle': 'h23',
      'minute-step': '15',
      'min-date-time': '2024-03-15T10:30',
      'max-date-time': '2024-03-22T17:00',
      value: '2024-03-15T12:00',
      'time-zone': 'Asia/Tokyo',
      'show-now-button': true,
    },
  },
  'DATE-A07-F18': {
    title: 'Default time for a new day',
    description: 'The first day picked takes 09:00 instead of midnight.',
    expectedBehavior: 'Picking a day fills in 09:00.',
    attributes: {
      label: 'Event',
      mode: 'datetime',
      'hour-cycle': 'h23',
      'default-time': '09:00',
    },
  },
  'DATE-A07-F21': {
    title: 'Apply and Cancel',
    description: 'The value changes only when Apply is pressed.',
    expectedBehavior: 'Cancel, Escape and a click outside keep the old value.',
    attributes: {
      label: 'Filter from',
      mode: 'datetime',
      'hour-cycle': 'h23',
      'commit-mode': 'confirm',
      value: '2024-03-15T08:00',
    },
  },
  'DATE-A07-F25': {
    title: 'Setting the time from code',
    description: 'setTime changes the time only and reports what is wrong.',
    expectedBehavior: 'The button sets 18:00 and keeps the day.',
    attributes: {
      label: 'Shift end',
      mode: 'datetime',
      'hour-cycle': 'h23',
      value: '2024-03-15T10:00',
    },
    actions: {
      'Set to end of shift': (picker) =>
        void (picker as WarDatePicker).setTime('18:00'),
      'Set 99:00': (picker) => void (picker as WarDatePicker).setTime('99:00'),
    },
  },
  'DATE-A07-F10': {
    title: 'Scrolling lists',
    description:
      'Each unit is its own list, opened with the chosen entry at the top.',
    expectedBehavior:
      'Opening shows 08 and 40 first; each list goes round with no end.',
    attributes: {
      label: 'Wake up',
      mode: 'time',
      'hour-cycle': 'h23',
      value: '08:40',
      'wheel-loop': true,
      'column-height': '200',
    },
  },
  'DATE-A07-F23': {
    title: 'Localized labels, numerals and RTL',
    description:
      'Digits, AM and PM, and direction follow the language; column names can be replaced.',
    expectedBehavior:
      'Arabic digits, laid out right to left. The button renames the columns at once.',
    attributes: {
      label: 'وقت البدء',
      lang: 'ar-EG',
      dir: 'rtl',
      mode: 'time',
      'numbering-system': 'arab',
      'hour-cycle': 'h23',
      value: '18:05',
    },
    actions: {
      'Rename columns': (picker) =>
        void ((picker as WarDatePicker).columnLabels = {
          hour: 'الساعة',
          minute: 'الدقيقة',
        }),
    },
  },
  'DATE-A07-F24': {
    title: 'DST gaps, overlaps and time zones',
    description:
      'In a time zone, a skipped time is moved and a repeated one asks for its offset.',
    expectedBehavior:
      'Choosing 02 gives 03:00, as 02:00 does not exist that day in Berlin.',
    attributes: {
      label: 'Backup at',
      mode: 'datetime',
      'hour-cycle': 'h23',
      'minute-step': '30',
      'time-zone': 'Europe/Berlin',
      'dst-overlap-policy': 'ask',
      value: '2027-03-28T01:00',
    },
    actions: {
      'Go to the repeated hour': (picker) => {
        picker.value = '2026-10-25T02:30';
      },
    },
  },
  'DATE-A07-F05': {
    title: 'Milliseconds column',
    description: 'Milliseconds on a step; typed values off the step are kept.',
    expectedBehavior:
      'The field shows 10:04:05.250 and the last list counts by 50.',
    attributes: {
      label: 'Filter from',
      mode: 'time',
      'hour-cycle': 'h23',
      'show-milliseconds': true,
      'millisecond-step': '50',
      value: '10:04:05.250',
    },
  },
  'DATE-A07-F12': {
    title: 'Clock-face entry',
    description:
      'A dial for the hour and then the minutes, by tap, drag or arrows.',
    expectedBehavior:
      'Hours 0 to 11 outside and 12 to 23 inside; picking one moves to minutes.',
    attributes: {
      label: 'Alarm',
      mode: 'time',
      'hour-cycle': 'h23',
      'time-presentation': 'clock',
      'minute-step': '5',
      value: '03:00',
    },
  },
};
