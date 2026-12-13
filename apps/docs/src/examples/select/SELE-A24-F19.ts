import { SelectColumnFilter } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A24-F19',
  'Filter Search, Select All and Blanks',
  'Search the values, select all of them, include blanks.',
  {
    attributes: [['label', 'Filter Search, Select All and Blanks']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `JSON.stringify(SelectColumnFilter.search([{ value: 1, label: 'Apple' }, { value: 2, label: 'Pear' }], 'ap'))`,
  },
);
