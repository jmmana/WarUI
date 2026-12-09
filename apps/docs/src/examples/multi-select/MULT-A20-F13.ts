import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A20-F13',
  'Runtime Disabled and Readonly Setters',
  'The disabled and readonly properties can change at any time.',
  [],
  {
    setup: (f) => {
      f.value = ['Austria', 'Brazil', 'Canada'];
    },
    actions: [
      ['disabled = true', (f) => (f.disabled = true)],
      ['disabled = false', (f) => (f.disabled = false)],
      ['readonly = true', (f) => (f.readonly = true)],
      ['readonly = false', (f) => (f.readonly = false)],
    ],
  },
);
