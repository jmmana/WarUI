import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A21-F16',
  'Web component slots and shadow parts styling',
  '::part targets such as base, chip and listbox restyle the internals.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Kiwi', 'Mango'];
      f.value = ['Apple'];
    },
    actions: [
      [
        'Parts',
        (f) => ({
          parts: [
            ...new Set(
              [...(f.shadowRoot?.querySelectorAll('[part]') ?? [])].map(
                (n) => n.getAttribute('part')?.split(' ')[0],
              ),
            ),
          ],
        }),
      ],
    ],
  },
);
