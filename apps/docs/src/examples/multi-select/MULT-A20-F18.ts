import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A20-F18',
  'Restore state from a snapshot',
  'setState migrates older versions and drops values the options no longer have.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 20 }, (_, i) => `Fruit ${i + 1}`);
      f.migrate = (_from, snap) => ({ ...snap, schemaVersion: 2 });
    },
    actions: [
      [
        'Restore v1',
        (f) => {
          const out = f.setState({
            schemaVersion: 1,
            value: ['Fruit 2', 'Obsolete'],
          });
          return { value: f.value, schemaVersion: out.schemaVersion };
        },
      ],
    ],
  },
);
