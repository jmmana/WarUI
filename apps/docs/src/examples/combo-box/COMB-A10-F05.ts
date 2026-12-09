import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A10-F05',
  'Density settings for popup and chips',
  'Density changes the height of options and chips.',
  [['multiple', true]],
  {
    setup: (box) => {
      box.values = ['Japan', 'Mexico'];
    },
    actions: ['compact', 'default', 'comfortable'].map(
      (v) =>
        [
          v,
          (box) => {
            box.density = v as never;
            return { density: v };
          },
        ] as const,
    ),
  },
);
