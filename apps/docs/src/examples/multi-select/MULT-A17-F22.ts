import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A17-F22',
  'Cascade layers for predictable overrides',
  'Tokens and ::part rules from the page override the component defaults without raising specificity.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 30 }, (_, i) => `Option ${i + 1}`);
      f.value = ['Option 2', 'Option 3'];
    },
    actions: [
      [
        'Override base',
        (f) => {
          f.style.setProperty(
            '--war-multiselect-control-bg',
            'var(--war-color-surface-variant)',
          );
        },
      ],
    ],
  },
);
