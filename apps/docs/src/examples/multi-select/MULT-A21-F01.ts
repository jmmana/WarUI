import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A21-F01',
  'Vanilla JS/TS instantiation',
  'mountInto creates a field from items, value and onChange without a framework.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Kiwi', 'Mango'];
    },
    actions: [
      [
        'Mount a second field',
        (f) => {
          const handle = f.mountInto(f.parentElement ?? document.body, {
            items: ['Apple', 'Kiwi'],
            value: ['Apple'],
            placeholder: 'Pick',
            onChange: () => {},
          });
          const out = { value: handle.getValue() };
          handle.destroy();
          return out;
        },
      ],
    ],
  },
);
