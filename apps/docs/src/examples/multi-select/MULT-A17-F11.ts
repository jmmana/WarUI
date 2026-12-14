import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A17-F11',
  'Stable class hooks',
  'Each slot exposes a stable part name that tests and styles can target.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 30 }, (_, i) => `Option ${i + 1}`);
      f.value = ['Option 2', 'Option 3'];
    },
    actions: [
      [
        'List parts',
        (f) => ({
          parts: [
            ...new Set(
              [...(f.shadowRoot?.querySelectorAll('[part]') ?? [])].map((n) =>
                n.getAttribute('part'),
              ),
            ),
          ],
        }),
      ],
    ],
  },
);
