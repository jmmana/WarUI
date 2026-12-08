import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A02-F02',
  'Multiple selection',
  'Several options are selected, up to max-selected.',
  {
    attributes: [
      ['label', 'Pick up to three'],
      ['multiple', true],
      ['max-selected', '3'],
      ['summary', true],
    ],
  },
);
