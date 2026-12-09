import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A02-F02',
  'Primitive options (strings and numbers)',
  'Options can be strings or numbers; both are listed and selected as given.',
  [],
  { options: ['Alpha', 'Beta', 3, 14, 'Gamma'] },
);
