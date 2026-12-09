import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A05-F02',
  'Tags Mode (Free Text Without an Option List)',
  'Without an option list, allow-create turns typed text into tags (Enter or comma).',
  [
    ['allow-create', true],
    ['placeholder', 'Type a tag and press Enter'],
  ],
  { options: [] },
);
