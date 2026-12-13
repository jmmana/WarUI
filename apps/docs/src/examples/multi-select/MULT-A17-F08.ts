import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A17-F08',
  'Control (trigger) and input token coverage',
  'Control background and border come from --war-multiselect-control-* tokens.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 30 }, (_, i) => `Option ${i + 1}`);
      f.value = ['Option 2', 'Option 3'];
    },
    actions: [
      [
        'Apply token',
        (f) => {
          f.style.setProperty(
            '--war-multiselect-control-border',
            'var(--war-color-focus-ring)',
          );
        },
      ],
      [
        'Reset',
        (f) => {
          f.style.removeProperty('--war-multiselect-control-border');
        },
      ],
    ],
  },
);
