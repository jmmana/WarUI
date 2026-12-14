import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A24-F16',
  'Idempotent keyboard selection and key repeat',
  'ignore-key-repeat drops the repeated keydown of a held key.',
  [['ignore-key-repeat', true]],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
    },
    actions: [
      [
        'Held key',
        (f) => {
          let n = 0;
          for (let i = 0; i < 10; i++) if (f.acceptAction('Space', i > 0)) n++;
          return { accepted: n };
        },
      ],
    ],
  },
);
