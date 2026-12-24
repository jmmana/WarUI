import { datePickerExample } from '../../lib/date-pickers-example.js';

type Picker = HTMLElement & {
  allowOvernight?: boolean;
  minDuration?: number;
  maxDuration?: number;
  activeEndpoint?: 'start' | 'end';
};

export default datePickerExample({
  featureId: 'DATE-A07-F19',
  tag: 'war-date-picker',
  title: 'Time range on a single day',
  description:
    'Office hours: a start and an end time in one popup, on two tabs.',
  expectedBehavior:
    'The input shows 09:00 – 17:30. Ends that break the duration rules are disabled; a start past the end moves the end.',
  attributes: {
    label: 'Office hours',
    mode: 'time',
    'selection-mode': 'range',
    'hour-cycle': 'h23',
    'minute-step': '30',
    'min-duration': '30',
    value: '09:00/17:30',
  },
  actions: {
    'Toggle allowOvernight': (picker: Picker) => {
      picker.allowOvernight = !picker.allowOvernight;
    },
    'minDuration 120': (picker: Picker) => {
      picker.minDuration = 120;
    },
    'maxDuration 600': (picker: Picker) => {
      picker.maxDuration = 600;
    },
  },
});
