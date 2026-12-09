import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A05-F11',
  'Selection Limit Interplay with Creation',
  'Created values count towards max-selected (3 here); war-limit reports the refusal.',
  [
    ['allow-create', true],
    ['max-selected', '3'],
  ],
);
