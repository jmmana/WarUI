import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A13-F02',
  'React Adapter with Controlled and Uncontrolled Modes',
  'WarComboBox takes value or defaultValue and reports changes through onChange; ref exposes the element.',
  [['value', 'Portugal']],
  {
    options: ['Portugal', 'Norway', 'Japan'],
    actions: [
      [
        'Set value externally to Norway',
        (box) => {
          box.value = 'Norway';
          return { value: box.value };
        },
      ],
    ],
    setup: (box) => {
      box.addEventListener('war-change', (e) => {
        box.title = String((e as CustomEvent<{ value: unknown }>).detail.value);
      });
    },
  },
);
