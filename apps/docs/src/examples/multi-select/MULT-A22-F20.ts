import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A22-F20',
  'Opt-in local performance marks',
  'perf-marks records performance marks locally; nothing is sent anywhere.',
  [
    ['perf-marks', true],
    ['mark-prefix', 'demo'],
  ],
  {
    setup: (f) => {
      f.options = Array.from({ length: 10 }, (_, i) => `Option ${i + 1}`);
    },
    actions: [
      [
        'Open and close',
        async (f) => {
          f.show();
          await f.updateComplete;
          f.hide();
          return { marks: f.perfEntries() };
        },
      ],
      [
        'Clear',
        (f) => {
          f.clearPerfMarks();
          return { marks: f.perfEntries() };
        },
      ],
    ],
  },
);
