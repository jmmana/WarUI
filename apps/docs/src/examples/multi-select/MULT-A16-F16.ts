import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A16-F16',
  'Required indicator',
  'A required field exposes aria-required and is invalid until a value is chosen.',
  [['required', true]],
  { form: true },
);
