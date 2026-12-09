import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A02-F03',
  'Checkbox selection mode',
  'Checkboxes select options, with select all, clear and invert.',
  {
    attributes: [
      ['label', 'Checkboxes'],
      ['multiple', true],
      ['checkboxes', true],
      ['select-all', true],
    ],
  },
);
