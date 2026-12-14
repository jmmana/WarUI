import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A26-F20',
  'Migration guide from common third-party select libraries',
  'convertConfig maps common names such as isClearable and isDisabled.',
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
        'Convert',
        (f) =>
          f.convertConfig({
            isMulti: true,
            isClearable: true,
            isDisabled: false,
            closeMenuOnSelect: false,
            weird: 1,
          }),
      ],
    ],
  },
);
