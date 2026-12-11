import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A02-F23',
  'Reactive data source subscription',
  'A subscribable source pushes new option lists live.',
  [],
  {
    setup: (f) => {
      f.optionsSource = {
        load: () => ['Austria'],
        subscribe: (cb) => {
          const t = setTimeout(() => cb(['Austria', 'Belgium']), 300);
          return () => clearTimeout(t);
        },
      };
    },
    actions: [['Read value', (f) => ({ value: f.value })]],
  },
);
