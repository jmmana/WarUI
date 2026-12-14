import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A16-F17',
  'Selection counter and max-reached state',
  'With max-selected the field stops at the limit and reports it with war-limit.',
  [['max-selected', '2']],
  {},
);
