import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A10-F04',
  'Visual variants: outlined, filled, underlined, borderless',
  'Outlined, filled, underlined and borderless variants.',
  [['variant', 'filled']],
  {
    actions: ['outlined', 'filled', 'underlined', 'borderless'].map(
      (v) =>
        [
          v,
          (box) => {
            box.variant = v as never;
            return { variant: v };
          },
        ] as const,
    ),
  },
);
