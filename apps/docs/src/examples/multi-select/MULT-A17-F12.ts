import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A17-F12',
  'State data attributes',
  'The host reflects data-open, data-disabled, data-invalid, data-readonly, data-loading and data-focused.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 30 }, (_, i) => `Option ${i + 1}`);
      f.value = ['Option 2', 'Option 3'];
    },
    actions: [
      [
        'Open',
        async (f) => {
          f.show();
          await f.updateComplete;
          return { open: f.hasAttribute('data-open') };
        },
      ],
      [
        'Disable',
        async (f) => {
          f.disabled = true;
          await f.updateComplete;
          return { disabled: f.hasAttribute('data-disabled') };
        },
      ],
      [
        'Enable',
        (f) => {
          f.disabled = false;
        },
      ],
    ],
  },
);
