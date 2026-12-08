import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A01-F08',
  'Split button trigger',
  'The main part runs the last action; the arrow opens the list.',
  {
    attributes: [
      ['split-button', true],
      ['remember-last', true],
      ['default-action', 'new'],
    ],
  },
);
