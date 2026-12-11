import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A05-F01',
  'Creatable mode',
  'With allow-create, text that matches no option becomes a new value.',
  [
    ['allow-create', true],
    ['placeholder', 'Type a new country'],
  ],
  {},
);
