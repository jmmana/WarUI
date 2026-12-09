import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A07-F09',
  'Editable Autocomplete Modes (aria-autocomplete)',
  'aria-autocomplete follows the mode: list, both with inline completion, or none without filtering.',
  [],
  {
    actions: [
      [
        'list',
        (box) => {
          box.inlineComplete = false;
          box.filterMode = 'contains';
          return 'list';
        },
      ],
      [
        'both',
        (box) => {
          box.inlineComplete = true;
          return 'both';
        },
      ],
      [
        'none',
        (box) => {
          box.filterMode = 'none';
          return 'none';
        },
      ],
    ],
  },
);
