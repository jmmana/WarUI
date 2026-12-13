import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A02-F20',
  'Custom data passthrough in option context',
  'Extra properties on an option object are kept and reach the change event.',
  [],
  {
    setup: (f) => {
      f.valueMode = 'option';
      f.valueField = 'value';
      f.options = [{ value: 'a', label: 'Alpha', badge: 'new' }];
    },
    actions: [['Select a', (f) => ({ changed: f.select('a') })]],
  },
);
