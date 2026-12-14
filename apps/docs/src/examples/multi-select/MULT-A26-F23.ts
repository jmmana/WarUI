import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A26-F23',
  'TypeScript generics and type inference demo',
  'Typed options keep value and events typed in the generated wrappers.',
  [],
  {
    setup: (f) => {
      f.options = [
        'Apple',
        'Banana',
        'Cherry',
        'Date',
        'Elderberry',
        'Fig',
        'Grape',
        'Honeydew',
      ];
    },
    actions: [['TypeScript', (f) => ({ source: f.snippet('ts') })]],
  },
);
