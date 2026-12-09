import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A14-F02',
  'Testing-Library-Friendly Accessible Queries',
  'Roles and accessible names are enough to find the parts.',
  [['open-on-focus', true]],
  {
    actions: [
      [
        'Query by role',
        (box) => {
          box.show();
          const root = box.shadowRoot;
          return {
            combobox: root
              ?.querySelector('[role=combobox]')
              ?.getAttribute('aria-label'),
            listbox: !!root?.querySelector('[role=listbox]'),
            options: root?.querySelectorAll('[role=option]').length,
          };
        },
      ],
    ],
  },
);
