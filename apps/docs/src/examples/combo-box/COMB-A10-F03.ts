import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A10-F03',
  'Size variants: compact, default, large',
  'Compact, default and large sizes.',
  [],
  {
    actions: ['sm', 'md', 'lg'].map(
      (v) =>
        [
          v,
          (box) => {
            box.size = v as never;
            return { size: v };
          },
        ] as const,
    ),
  },
);
