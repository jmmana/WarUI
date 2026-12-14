import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A14-F25',
  'Automated accessibility audit panel',
  'Local checks for a missing accessible name or a dangling active-descendant; nothing leaves the browser.',
  [['label', 'Fruit']],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana'];
    },
    actions: [
      [
        'Run audit',
        (f) => {
          const root = f.shadowRoot;
          const input = root?.querySelector('input');
          const active = input?.getAttribute('aria-activedescendant');
          return {
            hasName: Boolean(f.label),
            danglingActive: Boolean(active && !root?.getElementById(active)),
          };
        },
      ],
    ],
  },
);
