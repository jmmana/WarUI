import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A06-F04',
  'Close on Select',
  'The list closes after a choice; close-on-select false keeps it open.',
  [],
  {
    actions: ['true', 'false'].map(
      (v) =>
        [
          `close-on-select ${v}`,
          (box) => {
            box.closeOnSelect = v;
            return { closeOnSelect: v };
          },
        ] as const,
    ),
  },
);
