import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A03-F10',
  'Overflow and scroll handling',
  'overflow decides what a cell does with content wider than itself: wrap, truncate with an ellipsis, or scroll.',
  {
    setup: async ({ s, button }) => {
      await s.updateComplete;
      s.replaceChildren();
      s.columns = 3;
      s.items = [
        {
          id: 1,
          text: 'An unbroken_identifier_that_is_far_wider_than_its_cell_1',
          span: 1,
        },
        {
          id: 2,
          text: 'Another_extremely_long_unbroken_value_that_needs_a_rule_2',
          span: 1,
        },
        { id: 3, text: 'Short', span: 1 },
      ];
      for (const mode of ['wrap', 'truncate', 'scroll'] as const)
        button(mode, () => {
          s.overflow = mode;
        });
    },
    code: "s.overflow = 'truncate'; // or 'wrap' | 'scroll'",
  },
);
