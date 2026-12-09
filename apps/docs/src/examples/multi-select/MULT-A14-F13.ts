import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { produce, ariaSnapshot } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A14-F13',
  'Grouped options semantics',
  'Groups are exposed as labelled groups whose headings are not options.',
  [
    ['text-field', 'name'],
    ['value-field', 'name'],
    ['group-by', 'kind'],
  ],
  {
    options: produce,
    actions: [
      [
        'show()',
        (f) => {
          f.show();
        },
      ],
      ['Inspect ARIA', (f) => ariaSnapshot(f)],
    ],
  },
);
