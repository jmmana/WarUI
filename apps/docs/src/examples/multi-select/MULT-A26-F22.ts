import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A26-F22',
  'Export example as standalone project',
  'A project is a few generated files: package.json, an entry file and a readme.',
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
    actions: [['Snippet', (f) => ({ source: f.snippet('react') })]],
  },
);
