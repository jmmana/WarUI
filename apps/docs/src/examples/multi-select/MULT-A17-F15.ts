import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A17-F15',
  'Per-slot inline style overrides',
  'slotStyles sets declarations on a slot, including custom properties.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 30 }, (_, i) => `Option ${i + 1}`);
      f.value = ['Option 2', 'Option 3'];
    },
    actions: [
      [
        'Style control',
        async (f) => {
          f.slotStyles = {
            control: {
              '--war-multiselect-control-border': 'var(--war-color-focus-ring)',
            },
          };
          await f.updateComplete;
          return { ok: true };
        },
      ],
    ],
  },
);
