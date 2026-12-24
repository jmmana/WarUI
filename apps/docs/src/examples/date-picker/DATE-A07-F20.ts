import { datePickerExample } from '../../lib/date-pickers-example.js';

type Picker = HTMLElement & {
  contiguousOnly?: boolean;
  activeEndpoint?: 'start' | 'end';
  minDuration?: number;
};

export default datePickerExample({
  featureId: 'DATE-A07-F20',
  tag: 'war-date-picker',
  title: 'Date-time range with per-endpoint times',
  description:
    'A rental: pick two days, then give each end its time on its tab. The 13th is disabled.',
  expectedBehavior:
    'Two clicks set both ends at 10:00 and 18:00. With contiguousOnly a range across the 13th is refused.',
  attributes: {
    label: 'Rental',
    mode: 'datetime',
    'selection-mode': 'range',
    'hour-cycle': 'h23',
    'minute-step': '30',
    'default-start-time': '10:00',
    'default-end-time': '18:00',
    'disabled-dates': '2024-03-13',
    min: '2024-03-01',
    max: '2024-03-31',
  },
  actions: {
    'Toggle contiguousOnly': (picker: Picker) => {
      picker.contiguousOnly = !picker.contiguousOnly;
    },
    'Edit the start': (picker: Picker) => {
      picker.activeEndpoint = 'start';
    },
    'Edit the end': (picker: Picker) => {
      picker.activeEndpoint = 'end';
    },
    'minDuration 480': (picker: Picker) => {
      picker.minDuration = 480;
    },
  },
});
