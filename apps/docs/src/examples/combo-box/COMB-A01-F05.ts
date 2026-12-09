import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A01-F05',
  'Custom value equality comparator',
  'compareWith matches objects by id, so a value loaded separately still marks its option as selected.',
  [
    ['multiple', true],
    ['label', 'Reviewers'],
  ],
  {
    options: [
      { id: 1, name: 'Ana' },
      { id: 2, name: 'Bo' },
    ],
    setup: (box) => {
      box.textField = 'name';
      box.valueAccessor = (i) => i;
      box.compareWith = (a, b) =>
        (a as { id: number }).id === (b as { id: number }).id;
      box.values = [{ id: 2, name: 'Bo' }];
    },
  },
);
