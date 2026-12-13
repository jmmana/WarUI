import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A07-F25',
  'Resolving selected values with async data sources',
  'resolveValues fetches labels for pre-set values; unknown ids follow unknownValue.',
  [['multiple', true]],
  {
    setup: (f) => {
      f.valueField = 'id';
      f.textField = 'name';
      f.options = [];
      f.resolveValues = (ids) =>
        new Promise((resolve) =>
          setTimeout(
            () =>
              resolve(
                ids
                  .filter((i) => i !== 99)
                  .map((id) => ({ id, name: 'Item ' + String(id) })),
              ),
            1000,
          ),
        );
      f.setValues([17, 42, 99]);
    },
  },
);
