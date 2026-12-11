import {
  warMultiSelectExample,
  pressKey,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A14-F06',
  'Roving-tabindex focus strategy (opt-in)',
  'With focus-strategy roving, DOM focus moves onto each option, with tabindex 0 on the active one and -1 on the rest.',
  [['focus-strategy', 'roving']],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
      f.show();
    },
    actions: [
      ['Down', (f) => pressKey(f, 'ArrowDown')],
      [
        'Down',
        (f) =>
          pressKey(f, 'ArrowDown').then((s) => ({
            ...s,
            focus: f.shadowRoot?.activeElement?.getAttribute('role'),
          })),
      ],
    ],
  },
);
