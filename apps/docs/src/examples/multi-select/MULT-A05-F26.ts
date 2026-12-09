import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A05-F26',
  'Form Integration and Serialization of Created Values',
  'Created values are submitted with the form like any other value.',
  [
    ['allow-create', true],
    ['name', 'tags'],
  ],
  { options: [], form: true },
);
