import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A02-F24',
  'Unified data source adapter interface',
  'One adapter shape (load, subscribe) feeds static, async or reactive options.',
  [],
  {
    setup: (f) => {
      f.optionsSource = {
        load: () => Promise.resolve(['Austria', 'Belgium', 'Chile']),
      };
    },
    actions: [['Read value', (f) => ({ value: f.value })]],
  },
);
