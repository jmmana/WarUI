import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A26-F19',
  'Migration guide from native <select multiple>',
  'multiSelectFromNativeSelect turns a native select into options, value and name.',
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
        'Keys',
        () => ({
          note: 'name, required, options and the selected values map one to one',
        }),
      ],
    ],
  },
);
