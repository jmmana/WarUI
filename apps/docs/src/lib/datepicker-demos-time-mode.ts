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
      'Loose text such as 930p is read; Arrow Up and Down step the part under the caret.',
    expectedBehavior: '930p becomes 9:30 PM; 25:00 is flagged and kept.',
    attributes: {
      label: 'Start',
      mode: 'time',
      'hour-cycle': 'h12',
      'segment-editing': true,
      'minute-step': '5',
      lang: 'en-US',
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
};
