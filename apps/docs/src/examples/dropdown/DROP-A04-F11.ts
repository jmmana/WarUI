import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A04-F11',
  'Selection change events and guards',
  'The guard refuses cherry.',
  {
    attributes: [
      ['selectable', true],
      ['placeholder', 'Choose fruit'],
    ],
    setup: ({ drop, log }) => {
      drop.items = ['Apple', 'Banana', 'Cherry', 'Damson', 'Elderberry'].map(
        (label) => ({ id: label.toLowerCase(), label }),
      );
      drop.beforeChange = (values) => {
        const ok = !values.includes('cherry');
        if (!ok) log('cherry refused');
        return ok;
      };
    },
    code: "drop.items = ['Apple', 'Banana', 'Cherry', 'Damson', 'Elderberry'].map((label) => ({ id: label.toLowerCase(), label }));\ndrop.beforeChange = (values) => { const ok = !values.includes('cherry'); if (!ok) log('cherry refused'); return ok; };",
  },
);
