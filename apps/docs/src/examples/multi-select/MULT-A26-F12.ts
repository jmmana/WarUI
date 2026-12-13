import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A26-F12',
  'Dev-mode misconfiguration warnings',
  'diagnoseConfig lists warnings such as a missing accessible name or both value and defaultValue.',
  [],
  {
    setup: (f) => {
      f.options = [
        'Apple',
        'Banana',
        'Cherry',
        'Date',
        'Elderberry',
        'Fig',
        'Grape',
        'Honeydew',
      ];
    },
    actions: [
      ['Diagnose', (f) => ({ warnings: f.diagnoseConfig(true, true) })],
    ],
  },
);
