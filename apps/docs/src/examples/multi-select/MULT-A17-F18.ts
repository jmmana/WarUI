import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A17-F18',
  'Scoped and nested themes',
  'Tokens set on any ancestor reach the field and its panel.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 30 }, (_, i) => `Option ${i + 1}`);
      f.value = ['Option 2', 'Option 3'];
    },
    actions: [
      [
        'Scope to parent',
        (f) => {
          f.parentElement?.style.setProperty(
            '--war-multiselect-panel-radius',
            '0',
          );
        },
      ],
    ],
  },
);
