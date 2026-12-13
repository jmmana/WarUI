import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A26-F21',
  'Shareable permalink playground state',
  'permalink encodes the state and applyPermalink restores it; unknown versions are ignored.',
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
      [
        'Make link',
        (f) => {
          f.value = ['Fig'];
          return { link: f.permalink() };
        },
      ],
      ['Apply bad link', (f) => ({ applied: f.applyPermalink('v9.nonsense') })],
    ],
  },
);
