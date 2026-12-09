import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A05-F16',
  'Locked and read-only chips',
  'Locked chips have no remove button; a read-only field locks them all.',
  [['multiple', true]],
  {
    setup: (box) => {
      box.lockedValues = ['Canada'];
      box.values = ['Canada', 'Japan'];
    },
    actions: [
      [
        'Toggle read-only',
        (box) => {
          box.readonly = !box.readonly;
          return { readonly: box.readonly };
        },
      ],
    ],
  },
);
