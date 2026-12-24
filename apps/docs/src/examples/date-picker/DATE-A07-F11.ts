import { datePickerExample } from '../../lib/date-pickers-example.js';

type Picker = HTMLElement & {
  wheelLoop?: boolean;
  wheelCommit?: 'settle' | 'release';
  wheelVisibleItems?: number;
};

export default datePickerExample({
  featureId: 'DATE-A07-F11',
  tag: 'war-date-picker',
  title: 'Wheel presentation (touch-friendly)',
  description:
    'Hours and minutes are wheels: flick, drag or turn the mouse wheel over them.',
  expectedBehavior:
    'The entry in the middle is chosen when the wheel comes to rest. Times after 18:00 are never rested on.',
  attributes: {
    mode: 'time',
    'hour-cycle': 'h23',
    'time-presentation': 'wheel',
    value: '07:00',
    'max-time': '18:00',
  },
  actions: {
    'Toggle wheelLoop': (picker: Picker) => {
      picker.wheelLoop = !picker.wheelLoop;
    },
    'Show 3 entries': (picker: Picker) => {
      picker.wheelVisibleItems = 3;
    },
    'Show 7 entries': (picker: Picker) => {
      picker.wheelVisibleItems = 7;
    },
    'Commit on release': (picker: Picker) => {
      picker.wheelCommit = 'release';
    },
  },
});
