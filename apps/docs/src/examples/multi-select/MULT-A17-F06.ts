import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A17-F06',
  'Panel (dropdown) token coverage',
  'Panel background, border and radius come from --war-multiselect-panel-* tokens.',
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
          f.style.setProperty('--war-multiselect-panel-radius', '1rem');
        },
      ],
      [
        'Reset',
        (f) => {
          f.style.removeProperty('--war-multiselect-panel-radius');
        },
      ],
    ],
  },
);
