import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A02-F08',
  'Group definitions and metadata',
  'groups defines group order separately from the options.',
  [],
  {
    setup: (f) => {
      f.valueField = 'value';
      f.textField = 'label';
      f.groupBy = 'g';
      f.groups = [{ id: 'fruit' }, { id: 'veg' }];
      f.options = [
        { value: 1, label: 'Leek', g: 'veg' },
        { value: 2, label: 'Pear', g: 'fruit' },
      ];
    },
    actions: [['Read value', (f) => ({ value: f.value })]],
  },
);
