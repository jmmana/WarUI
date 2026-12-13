import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A21-F12',
  'Blazor @bind-Value two-way binding',
  'The Blazor wrapper binds value and the war-change event.',
  [],
  {
    setup: (f) => {
f.options = ['Apple', 'Banana', 'Cherry', 'Kiwi', 'Mango'];
    },
    actions: [
['Names', (f) => f.adapterNames('value')]
    ],
  },
);
