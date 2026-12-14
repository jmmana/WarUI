import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A17-F20',
  'Headless hook and render props',
  'headlessState returns the open state, active index and per-option flags for a custom UI.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 30 }, (_, i) => `Option ${i + 1}`);
      f.value = ['Option 2', 'Option 3'];
    },
    actions: [
      [
        'Open and read',
        async (f) => {
          f.show();
          await f.updateComplete;
          const s = f.headlessState();
          return {
            isOpen: s.isOpen,
            options: s.options.length,
            selected: s.selected,
          };
        },
      ],
    ],
  },
);
