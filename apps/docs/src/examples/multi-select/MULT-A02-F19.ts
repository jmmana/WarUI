import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A02-F19',
  'Value mode: emit values or full option objects',
  'valueMode option adds the original option objects to the change event.',
  [],
  {
    setup: (f) => {
      f.valueMode = 'option';
      f.valueField = 'value';
      f.options = [{ value: 'a', label: 'Alpha', tier: 'gold' }];
    },
    actions: [['Select a', (f) => ({ changed: f.select('a') })]],
  },
);
