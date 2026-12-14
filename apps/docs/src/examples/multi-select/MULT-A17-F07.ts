import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A17-F07',
  'Option state token coverage',
  'Selected options take --war-multiselect-option-selected-bg.',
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
            '--war-multiselect-option-selected-bg',
            'var(--war-color-surface-variant)',
          );
        },
      ],
      [
        'Reset',
        (f) => {
          f.style.removeProperty('--war-multiselect-option-selected-bg');
        },
      ],
    ],
  },
);
