import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A26-F25',
  'Version switcher with API diff and deprecation preview',
  'deprecationsIn names the replacement for each deprecated option.',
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
        'Check config',
        (f) => ({
          deprecated: f.deprecationsIn({ maxTags: 3, searchable: true }),
        }),
      ],
    ],
  },
);
